package com.salutia.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.salutia.dto.ClientDto;
import com.salutia.mapper.ClientMapper;
import com.salutia.repository.ClientRepository;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final ClientMapper clientMapper;

    public ClientServiceImpl(ClientRepository clientRepository, ClientMapper clientMapper) {
        this.clientRepository = clientRepository;
        this.clientMapper = clientMapper;
    }

    @Override
    public List<ClientDto> getClients() {
        return clientRepository.findAll().stream()
                .map(clientMapper::toDto)
                .toList();
    }
}
