package com.salutia.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.stereotype.Service;

import com.salutia.domain.CardPrice;
import com.salutia.domain.Client;
import com.salutia.repository.CardPriceRepository;
import com.salutia.repository.PersonRepository;

// Colaborador interno do ClientServiceImpl, não é um serviço exposto por controller — por isso
// não segue o padrão "interface + Impl" das restantes camadas de serviço.
@Service
public class ClientPricingService {

    static final short ACTIVE_PERSON_STATUS = 1;

    private final PersonRepository personRepository;
    private final CardPriceRepository cardPriceRepository;

    public ClientPricingService(PersonRepository personRepository, CardPriceRepository cardPriceRepository) {
        this.personRepository = personRepository;
        this.cardPriceRepository = cardPriceRepository;
    }

    /**
     * Recalcula totalPersons, totalPaying e price a partir das pessoas em BD. Não grava:
     * quem chama é dono do Client e faz o save.
     */
    public void recalculate(Client client) {
        int totalPersons = personRepository.countByClientId(client.getId());
        int totalPaying = personRepository.countByClientIdAndPayingTrueAndStatus(client.getId(), ACTIVE_PERSON_STATUS);

        client.setTotalPersons((short) totalPersons);
        client.setTotalPaying((short) totalPaying);
        client.setPrice(priceFor(client.getCardId(), totalPaying));
    }

    /** Preço do escalão aplicável x nº de pagantes; 0 se não houver pagantes ou escalão. */
    public BigDecimal priceFor(Long cardId, int payingPersons) {
        if (payingPersons < 1) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return cardPriceRepository
                .findFirstByCardIdAndMinPersonsLessThanEqualOrderByMinPersonsDesc(cardId, payingPersons)
                .map(CardPrice::getPrice)
                .map(price -> price.multiply(BigDecimal.valueOf(payingPersons)).setScale(2, RoundingMode.HALF_UP))
                .orElse(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
    }
}
