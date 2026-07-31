package com.salutia.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.salutia.domain.Client;
import com.salutia.domain.User;
import com.salutia.dto.ClientDto;
import com.salutia.mapper.ClientMapper;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.UserRepository;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final ClientMapper clientMapper;

    public ClientServiceImpl(ClientRepository clientRepository, UserRepository userRepository,
            ClientMapper clientMapper) {
        this.clientRepository = clientRepository;
        this.userRepository = userRepository;
        this.clientMapper = clientMapper;
    }

    @Override
    public List<ClientDto> getClients() {
        List<Client> clients = clientRepository.findAll();

        //Ideia: obter a lista de ids para depois fazer query dos nomes mapeados pelo id => nome
        List<Long> userIds = clients.stream()
                .map(Client::getUserId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        // mapa id => name
        Map<Long, String> userNamesById = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, User::getName));

        return clients.stream()
                .map(client -> clientMapper.toDto(client, userNamesById.get(client.getUserId())))
                .toList();
    }
}
