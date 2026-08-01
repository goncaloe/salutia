package com.salutia.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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
    public Page<ClientListDto> getClients(Pageable pageable, String search) {
        return clientRepository.findClientList(pageable, search);
    }
}
