package com.salutia.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.salutia.domain.Client;
import com.salutia.dto.ClientDto;

@Mapper(componentModel = "spring")
public interface ClientMapper {

    @Mapping(target = "userName", source = "userName")
    ClientDto toDto(Client client, String userName);
}
