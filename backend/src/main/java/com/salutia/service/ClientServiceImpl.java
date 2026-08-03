package com.salutia.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.salutia.domain.Card;
import com.salutia.domain.Client;
import com.salutia.domain.User;
import com.salutia.dto.ClientCardDto;
import com.salutia.dto.ClientContractDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.ClientListDto;
import com.salutia.dto.ClientNotesDto;
import com.salutia.dto.ClientUserDto;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.specification.ClientSpecifications;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;

    public ClientServiceImpl(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    @Override
    public Page<ClientListDto> getClients(Pageable pageable, String search, List<Short> statusCodes) {
        Specification<Client> spec = ClientSpecifications.withSearchAndStatus(search, statusCodes);
        return clientRepository.findAll(spec, pageable).map(this::toDto);
    }

    @Override
    public ClientDetailDto getClient(Long id) {
        Client client = clientRepository.findByIdWithUserAndCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));
        return toDetailDto(client);
    }

    private ClientDetailDto toDetailDto(Client client) {
        User user = client.getUser();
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
                client.getGender(),
                client.getBirthDate(),
                client.getIdentType(),
                client.getIdentNumber(),
                client.getNif(),
                client.getCivilStatus(),
                client.getZipcode(),
                client.getZipcode2(),
                client.getStreet(),
                client.getHouse(),
                client.getLocation(),
                client.getCity(),
                client.getDistrict(),
                client.getPhone(),
                client.getJob(),
                client.getPaymentInterval(),
                client.getTotalClients(),
                client.getTotalPaying(),
                client.isPaying(),
                client.getPrice(),
                client.isHasCard(),
                client.getCardNumber(),
                client.isCardSent(),
                client.isAutoRenew(),
                client.getNotes(),
                client.getCreatedAt(),
                client.getStatus(),
                toUserDto(user),
                toCardDto(card));
    }

    @Override
    @Transactional
    public ClientDetailDto updateContract(Long id, ClientContractDto dto) {
        Client client = clientRepository.findByIdWithUserAndCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setAgentId(dto.getAgentId());
        client.setPrice(dto.getPrice());
        client.setPaymentInterval(dto.getPaymentInterval());
        client.setCardNumber(dto.getCardNumber());
        client.setCardSent(dto.isCardSent());
        client.setStartAt(dto.getStartAt());
        client.setEndAt(dto.getEndAt());
        client.setAutoRenew(dto.isAutoRenew());
        client.setStatus(dto.getStatus());

        Client saved = clientRepository.save(client);
        return toDetailDto(saved);
    }

    @Override
    @Transactional
    public ClientDetailDto updateNotes(Long id, ClientNotesDto dto) {
        Client client = clientRepository.findByIdWithUserAndCard(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        client.setNotes(dto.getNotes());

        Client saved = clientRepository.save(client);
        return toDetailDto(saved);
    }

    private ClientUserDto toUserDto(User user) {
        if (user == null) {
            return null;
        }
        return new ClientUserDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getName(),
                user.getCreatedAt(),
                user.getUpdatedAt(),
                user.getStatus());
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

    private ClientListDto toDto(Client client) {
        User user = client.getUser();
        Card card = client.getCard();
        return new ClientListDto(
                client.getId(),
                user != null ? user.getName() : null,
                client.getNif(),
                client.isHasCard(),
                client.getCardId(),
                card != null ? card.getName() : null,
                client.getTotalClients(),
                client.isCardSent(),
                client.getStatus());
    }
}
