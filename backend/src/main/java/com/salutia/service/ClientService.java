package com.salutia.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.salutia.dto.ClientListDto;

public interface ClientService {

    Page<ClientListDto> getClients(Pageable pageable, String search);
}
