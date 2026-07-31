package com.salutia.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.salutia.dto.ClientListDto;
import com.salutia.repository.ClientRepository;

@Service
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;

    public ClientServiceImpl(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    @Override
    public List<ClientListDto> getClients() {
        return clientRepository.findClientList();
    }
}
