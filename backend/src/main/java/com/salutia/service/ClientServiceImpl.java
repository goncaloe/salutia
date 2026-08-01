package com.salutia.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.salutia.domain.Card;
import com.salutia.domain.Client;
import com.salutia.domain.User;
import com.salutia.dto.ClientListDto;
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
