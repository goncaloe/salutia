package com.salutia.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.salutia.dto.ClientAddressDto;
import com.salutia.dto.ClientBankDto;
import com.salutia.dto.ClientCardUpdateDto;
import com.salutia.dto.ClientContractDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.ClientListDto;
import com.salutia.dto.ClientNotesDto;
import com.salutia.dto.PersonCreateDto;
import com.salutia.dto.PersonUpdateDto;

public interface ClientService {

    Page<ClientListDto> getClients(Pageable pageable, String search, List<Short> statusCodes);

    ClientDetailDto getClient(Long id);

    ClientDetailDto updateContract(Long id, ClientContractDto dto);

    ClientDetailDto updateNotes(Long id, ClientNotesDto dto);

    ClientDetailDto createPerson(Long clientId, PersonCreateDto dto);

    ClientDetailDto updatePerson(Long clientId, Long personId, PersonUpdateDto dto);

    ClientDetailDto updateAddress(Long clientId, ClientAddressDto dto);

    ClientDetailDto updateBank(Long clientId, ClientBankDto dto);

    ClientDetailDto updateCard(Long clientId, ClientCardUpdateDto dto);
}
