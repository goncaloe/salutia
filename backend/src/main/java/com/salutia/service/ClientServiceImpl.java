package com.salutia.service;

import java.util.List;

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
    public Page<ClientListDto> getClients(Pageable pageable, String search, List<Short> statusCodes) {
        List<Short> normalizedStatusCodes = (statusCodes == null || statusCodes.isEmpty()) ? null : statusCodes;
        return clientRepository.findClientList(pageable, search, normalizedStatusCodes);
    }
}
