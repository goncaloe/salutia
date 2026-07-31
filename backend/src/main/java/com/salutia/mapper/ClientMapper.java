package com.salutia.mapper;

import org.mapstruct.Mapper;

import com.salutia.domain.Client;
import com.salutia.dto.ClientDto;

@Mapper(componentModel = "spring")
public interface ClientMapper {

    ClientDto toDto(Client client);
}
