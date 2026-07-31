package com.salutia.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.salutia.dto.ClientListDto;
import com.salutia.service.ClientService;

@RestController
@RequestMapping("/api/clients")
public class ClientsController {

    private final ClientService clientService;

    public ClientsController(ClientService clientService) {
        this.clientService = clientService;
    }

    @GetMapping
    public List<ClientListDto> getClients() {
        return clientService.getClients();
    }
}
