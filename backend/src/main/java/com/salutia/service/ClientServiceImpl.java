package com.salutia.service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.salutia.domain.Card;
import com.salutia.domain.Client;
import com.salutia.domain.ClientPerson;
import com.salutia.dto.ClientCardDto;
import com.salutia.dto.ClientContractDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.ClientListDto;
import com.salutia.dto.ClientNotesDto;
import com.salutia.dto.ClientPersonDto;
import com.salutia.repository.ClientPersonRepository;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.specification.ClientSpecifications;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final ClientPersonRepository clientPersonRepository;

    public ClientServiceImpl(ClientRepository clientRepository, ClientPersonRepository clientPersonRepository) {
        this.clientRepository = clientRepository;
        this.clientPersonRepository = clientPersonRepository;
    }

    @Override
    public Page<ClientListDto> getClients(Pageable pageable, String search, List<Short> statusCodes) {
        Specification<Client> spec = ClientSpecifications.withSearchAndStatus(search, statusCodes);
        Page<Client> page = clientRepository.findAll(spec, pageable);

        List<Long> clientIds = page.getContent().stream().map(Client::getId).toList();
        Map<Long, ClientPerson> mainPersonByClientId = clientPersonRepository
                .findByClientIdInAndMainTrue(clientIds).stream()
                .collect(Collectors.toMap(ClientPerson::getClientId, Function.identity()));

        return page.map(client -> toDto(client, mainPersonByClientId.get(client.getId())));
    }

    @Override
    public ClientDetailDto getClient(Long id) {
        Client client = clientRepository.findByIdWithCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));
        List<ClientPerson> persons = clientPersonRepository.findByClientIdOrderByMainDescIdAsc(id);
        return toDetailDto(client, persons);
    }

    private ClientDetailDto toDetailDto(Client client, List<ClientPerson> persons) {
        Card card = client.getCard();
        return new ClientDetailDto(
                client.getId(),
                client.getAgentId(),
                client.getStartAt(),
                client.getEndAt(),
                client.getBankHolder(),
                client.getBankName(),
                client.getBankBranch(),
                client.getNib(),
                client.getCivilStatus(),
                client.getJob(),
                client.getPaymentInterval(),
                client.getTotalClients(),
                client.getTotalPaying(),
                client.getPrice(),
                client.isHasCard(),
                client.isCardSent(),
                client.isAutoRenew(),
                client.getNotes(),
                client.getCreatedAt(),
                client.getStatus(),
                toCardDto(card),
                persons.stream().map(this::toPersonDto).toList());
    }

    @Override
    @Transactional
    public ClientDetailDto updateContract(Long id, ClientContractDto dto) {
        Client client = clientRepository.findByIdWithCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setAgentId(dto.getAgentId());
        client.setPrice(dto.getPrice());
        client.setPaymentInterval(dto.getPaymentInterval());
        client.setCardSent(dto.isCardSent());
        client.setStartAt(dto.getStartAt());
        client.setEndAt(dto.getEndAt());
        client.setAutoRenew(dto.isAutoRenew());
        client.setStatus(dto.getStatus());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = clientPersonRepository.findByClientIdOrderByMainDescIdAsc(id);
        return toDetailDto(saved, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto updateNotes(Long id, ClientNotesDto dto) {
        Client client = clientRepository.findByIdWithCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setNotes(dto.getNotes());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = clientPersonRepository.findByClientIdOrderByMainDescIdAsc(id);
        return toDetailDto(saved, persons);
    }

    private ClientPersonDto toPersonDto(ClientPerson person) {
        return new ClientPersonDto(
                person.getId(),
                person.isMain(),
                person.getName(),
                person.getEmail(),
                person.getCardNumber() != null ? person.getCardNumber().toString() : null,
                person.getZipcode(),
                person.getZipcode2(),
                person.getStreet(),
                person.getHouse(),
                person.getLocation(),
                person.getCity(),
                person.getDistrict(),
                person.getGender(),
                person.getBirthDate(),
                person.getIdentType(),
                person.getIdentNumber(),
                person.getNif(),
                person.getPhone(),
                person.isPaying(),
                person.getStatus(),
                person.getCreatedAt());
    }

    private ClientCardDto toCardDto(Card card) {
        if (card == null) {
            return null;
        }
        return new ClientCardDto(
                card.getId(),
                card.getName(),
                card.getCode(),
                card.getActivationPrice(),
                card.getStatus());
    }

    private ClientListDto toDto(Client client, ClientPerson mainPerson) {
        Card card = client.getCard();
        return new ClientListDto(
                client.getId(),
                mainPerson != null ? mainPerson.getName() : null,
                mainPerson != null ? mainPerson.getNif() : null,
                client.isHasCard(),
                client.getCardId(),
                card != null ? card.getName() : null,
                client.getTotalClients(),
                client.isCardSent(),
                client.getStatus());
    }
}
