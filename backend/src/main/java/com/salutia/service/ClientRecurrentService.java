package com.salutia.service;

import java.util.List;

import com.salutia.dto.ClientRecurrentDto;

public interface ClientRecurrentService {

    List<ClientRecurrentDto> getRecurrents(Long clientId);
}
