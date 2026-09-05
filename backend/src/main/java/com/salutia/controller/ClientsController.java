package com.salutia.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.salutia.dto.ClientAddressDto;
import com.salutia.dto.ClientBankDto;
import com.salutia.dto.ClientCardUpdateDto;
import com.salutia.dto.ClientContractDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.ClientListDto;
import com.salutia.dto.ClientNotesDto;
import com.salutia.dto.ClientRecurrentDto;
import com.salutia.dto.PersonCreateDto;
import com.salutia.dto.PersonUpdateDto;
import com.salutia.service.ClientRecurrentService;
import com.salutia.service.ClientService;

@RestController
@RequestMapping("/api/clients")
public class ClientsController {

    private static final int PAGE_SIZE = 20;

    private final ClientService clientService;
    private final ClientRecurrentService clientRecurrentService;

    public ClientsController(ClientService clientService, ClientRecurrentService clientRecurrentService) {
        this.clientService = clientService;
        this.clientRecurrentService = clientRecurrentService;
    }

    @GetMapping
    public Page<ClientListDto> getClients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) List<Short> statusCodes) {
        return clientService.getClients(PageRequest.of(page, PAGE_SIZE, Sort.by("id").descending()), search,
                statusCodes);
    }

    @GetMapping("/{id}")
    public ClientDetailDto getClient(@PathVariable Long id) {
        return clientService.getClient(id);
    }

    @PutMapping("/{id}/contract")
    public ClientDetailDto updateContract(@PathVariable Long id, @RequestBody ClientContractDto dto) {
        return clientService.updateContract(id, dto);
    }

    @PutMapping("/{id}/notes")
    public ClientDetailDto updateNotes(@PathVariable Long id, @RequestBody ClientNotesDto dto) {
        return clientService.updateNotes(id, dto);
    }

    @PostMapping("/{clientId}/persons")
    public ClientDetailDto createPerson(@PathVariable Long clientId, @RequestBody PersonCreateDto dto) {
        return clientService.createPerson(clientId, dto);
    }

    @PutMapping("/{clientId}/persons/{personId}")
    public ClientDetailDto updatePerson(
            @PathVariable Long clientId,
            @PathVariable Long personId,
            @RequestBody PersonUpdateDto dto) {
        return clientService.updatePerson(clientId, personId, dto);
    }

    @PutMapping("/{clientId}/address")
    public ClientDetailDto updateAddress(@PathVariable Long clientId, @RequestBody ClientAddressDto dto) {
        return clientService.updateAddress(clientId, dto);
    }

    @PutMapping("/{clientId}/bank")
    public ClientDetailDto updateBank(@PathVariable Long clientId, @RequestBody ClientBankDto dto) {
        return clientService.updateBank(clientId, dto);
    }

    @PutMapping("/{clientId}/card")
    public ClientDetailDto updateCard(@PathVariable Long clientId, @RequestBody ClientCardUpdateDto dto) {
        return clientService.updateCard(clientId, dto);
    }

    @GetMapping("/{clientId}/recurrents")
    public List<ClientRecurrentDto> getRecurrents(@PathVariable Long clientId) {
        return clientRecurrentService.getRecurrents(clientId);
    }
}
