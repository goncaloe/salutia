package com.salutia.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.salutia.domain.Card;
import com.salutia.domain.CardPrice;
import com.salutia.domain.Client;
import com.salutia.dto.CardDto;
import com.salutia.dto.CardPriceDto;
import com.salutia.dto.CardPricesDto;
import com.salutia.dto.CardUpdateDto;
import com.salutia.repository.CardPriceRepository;
import com.salutia.repository.CardRepository;
import com.salutia.repository.ClientRepository;

@Service
public class CardServiceImpl implements CardService {

    private final CardRepository cardRepository;
    private final CardPriceRepository cardPriceRepository;
    private final ClientRepository clientRepository;
    private final ClientPricingService clientPricingService;

    public CardServiceImpl(CardRepository cardRepository, CardPriceRepository cardPriceRepository,
            ClientRepository clientRepository, ClientPricingService clientPricingService) {
        this.cardRepository = cardRepository;
        this.cardPriceRepository = cardPriceRepository;
        this.clientRepository = clientRepository;
        this.clientPricingService = clientPricingService;
    }

    @Override
    public List<CardDto> getCards() {
        Map<Long, List<CardPrice>> pricesByCardId = cardPriceRepository
                .findAllByOrderByCardIdAscMinPersonsAsc().stream()
                .collect(Collectors.groupingBy(CardPrice::getCardId));

        return cardRepository.findAllByOrderByNameAsc().stream()
                .map(card -> toCardDto(card, pricesByCardId.getOrDefault(card.getId(), List.of())))
                .toList();
    }

    @Override
    @Transactional
    public CardDto updateCard(Long id, CardUpdateDto dto) {
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cartão não encontrado"));

        String name = dto.getName() == null ? null : dto.getName().trim();
        if (name == null || name.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nome obrigatório");
        }

        String code = dto.getCode() == null ? null : dto.getCode().trim().toUpperCase();
        if (code == null || code.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código obrigatório");
        }
        if (code.length() > 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código com no máximo 3 caracteres");
        }

        BigDecimal activationPrice = dto.getActivationPrice();
        if (activationPrice == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preço de ativação obrigatório");
        }
        if (activationPrice.signum() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preço de ativação não pode ser negativo");
        }

        card.setName(name);
        card.setCode(code);
        card.setActivationPrice(activationPrice);

        Card saved = cardRepository.save(card);
        return toCardDto(saved, cardPriceRepository.findByCardIdOrderByMinPersonsAsc(saved.getId()));
    }

    @Override
    @Transactional
    public CardDto updateCardPrices(Long id, CardPricesDto dto) {
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cartão não encontrado"));

        List<BigDecimal> prices = dto.getPrices();
        if (prices == null || prices.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "É necessário pelo menos um escalão");
        }
        for (BigDecimal price : prices) {
            if (price == null || price.signum() < 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preço inválido");
            }
        }

        // delete + flush antes dos inserts: sem flush, o delete é adiado pela JPA e o primeiro
        // insert colide com o índice UNIQUE (card_id, min_persons).
        cardPriceRepository.deleteByCardId(id);
        cardPriceRepository.flush();

        List<CardPrice> escaloes = new ArrayList<>(prices.size());
        for (int i = 0; i < prices.size(); i++) {
            CardPrice escalao = new CardPrice();
            escalao.setCardId(id);
            escalao.setMinPersons(i + 1);
            escalao.setPrice(prices.get(i));
            escaloes.add(escalao);
        }
        cardPriceRepository.saveAll(escaloes);

        // recálculo em massa dos contratos deste cartão na mesma transação — clients.price é um
        // valor guardado, sem isto ficariam com preços obsoletos até à próxima alteração.
        List<Client> clients = clientRepository.findAllByCardId(id);
        for (Client client : clients) {
            clientPricingService.recalculate(client);
        }
        clientRepository.saveAll(clients);

        return toCardDto(card, escaloes);
    }

    private CardDto toCardDto(Card card, List<CardPrice> prices) {
        return new CardDto(
                card.getId(),
                card.getName(),
                card.getCode(),
                card.getActivationPrice(),
                card.getStatus(),
                prices.stream().map(this::toPriceDto).toList());
    }

    private CardPriceDto toPriceDto(CardPrice price) {
        return new CardPriceDto(price.getMinPersons(), price.getPrice());
    }
}