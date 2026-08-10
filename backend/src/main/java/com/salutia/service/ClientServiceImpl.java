package com.salutia.service;

import java.time.OffsetDateTime;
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
import com.salutia.dto.ClientAddressDto;
import com.salutia.dto.ClientBankDto;
import com.salutia.dto.ClientCardDto;
import com.salutia.dto.ClientContractDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.ClientListDto;
import com.salutia.dto.ClientNotesDto;
import com.salutia.dto.PersonCreateDto;
import com.salutia.dto.PersonDto;
import com.salutia.dto.PersonUpdateDto;
import com.salutia.repository.CardRepository;
import com.salutia.repository.PersonRepository;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.specification.ClientSpecifications;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final PersonRepository personRepository;
    private final CardRepository cardRepository;

    public ClientServiceImpl(ClientRepository clientRepository, PersonRepository personRepository,
            CardRepository cardRepository) {
        this.clientRepository = clientRepository;
        this.personRepository = personRepository;
        this.cardRepository = cardRepository;
    }

    @Override
    public Page<ClientListDto> getClients(Pageable pageable, String search, List<Short> statusCodes) {
        Specification<Client> spec = ClientSpecifications.withSearchAndStatus(search, statusCodes);
        Page<Client> page = clientRepository.findAll(spec, pageable);

        List<Long> clientIds = page.getContent().stream().map(Client::getId).toList();
        Map<Long, ClientPerson> mainPersonByClientId = personRepository
                .findByClientIdInAndMainTrue(clientIds).stream()
                .collect(Collectors.toMap(ClientPerson::getClientId, Function.identity()));

        return page.map(client -> toDto(client, mainPersonByClientId.get(client.getId())));
    }

    @Override
    public ClientDetailDto getClient(Long id) {
        Client client = clientRepository.findByIdWithCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));
        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(id);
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
                client.getNib(),
                client.getZipcode(),
                client.getZipcode2(),
                client.getStreet(),
                client.getHouse(),
                client.getLocation(),
                client.getCity(),
                client.getDistrict(),
                client.getTotalPersons(),
                client.getTotalPaying(),
                client.getPrice(),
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
        client.setCardSent(dto.isCardSent());
        client.setStartAt(dto.getStartAt());
        client.setEndAt(dto.getEndAt());
        client.setAutoRenew(dto.isAutoRenew());
        client.setStatus(dto.getStatus());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(id);
        return toDetailDto(saved, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto updateNotes(Long id, ClientNotesDto dto) {
        Client client = clientRepository.findByIdWithCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setNotes(dto.getNotes());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(id);
        return toDetailDto(saved, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto createPerson(Long clientId, PersonCreateDto dto) {
        Client client = clientRepository.findByIdWithCard(clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));
        if (client.getCardId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente sem cartão associado");
        }

        ClientPerson person = new ClientPerson();
        person.setClientId(clientId);
        person.setMain(false);
        person.setCreatedAt(OffsetDateTime.now());
        person.setName(orEmpty(dto.getName()));
        person.setEmail(orEmpty(dto.getEmail()));
        person.setCardId(client.getCardId());
        person.setCardNumber(cardRepository.assignNextCardNumber(client.getCardId()));
        person.setGender(orEmpty(dto.getGender()));
        person.setBirthDate(dto.getBirthDate());
        person.setIdentType(orZero(dto.getIdentType()));
        person.setIdentNumber(orEmpty(dto.getIdentNumber()));
        person.setNif(orEmpty(dto.getNif()));
        person.setPhone(orEmpty(dto.getPhone()));
        person.setPaying(dto.isPaying());
        person.setStatus(orZero(dto.getStatus()));

        personRepository.save(person);

        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(clientId);
        return toDetailDto(client, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto updatePerson(Long clientId, Long personId, PersonUpdateDto dto) {
        Client client = clientRepository.findByIdWithCard(clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        ClientPerson person = personRepository.findById(personId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Beneficiário não encontrado"));
        if (!person.getClientId().equals(clientId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Beneficiário não encontrado");
        }

        person.setName(orEmpty(dto.getName()));
        person.setEmail(orEmpty(dto.getEmail()));
        person.setCardNumber(parseCardNumber(dto.getCardNumber()));
        person.setGender(orEmpty(dto.getGender()));
        person.setBirthDate(dto.getBirthDate());
        person.setIdentType(orZero(dto.getIdentType()));
        person.setIdentNumber(orEmpty(dto.getIdentNumber()));
        person.setNif(orEmpty(dto.getNif()));
        person.setPhone(orEmpty(dto.getPhone()));
        person.setPaying(dto.isPaying());
        person.setStatus(orZero(dto.getStatus()));

        personRepository.save(person);

        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(clientId);
        return toDetailDto(client, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto updateAddress(Long clientId, ClientAddressDto dto) {
        Client client = clientRepository.findByIdWithCard(clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setStreet(dto.getStreet());
        client.setHouse(dto.getHouse());
        client.setZipcode(dto.getZipcode());
        client.setCity(dto.getCity());
        client.setLocation(dto.getLocation());
        client.setDistrict(dto.getDistrict());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(clientId);
        return toDetailDto(saved, persons);
    }

    @Override
    @Transactional
    public ClientDetailDto updateBank(Long clientId, ClientBankDto dto) {
        Client client = clientRepository.findByIdWithCard(clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setBankHolder(dto.getBankHolder());
        client.setBankName(dto.getBankName());
        client.setNib(dto.getNib());

        Client saved = clientRepository.save(client);
        List<ClientPerson> persons = personRepository.findByClientIdOrderByMainDescIdAsc(clientId);
        return toDetailDto(saved, persons);
    }

    //métodos auxiliares:
    private String orEmpty(String value) {
        return value != null ? value : "";
    }

    private Short orZero(Short value) {
        return value != null ? value : (short) 0;
    }

    private Long parseCardNumber(String cardNumber) {
        if (cardNumber == null || cardNumber.isBlank()) {
            return null;
        }
        try {
            return Long.parseLong(cardNumber.trim());
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Número de cartão inválido");
        }
    }

    private PersonDto toPersonDto(ClientPerson person) {
        return new PersonDto(
                person.getId(),
                person.isMain(),
                person.getName(),
                person.getEmail(),
                person.getCardNumber() != null ? person.getCardNumber().toString() : null,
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
                client.getCardId(),
                card != null ? card.getName() : null,
                client.getTotalPersons(),
                client.isCardSent(),
                client.getStatus());
    }
}
