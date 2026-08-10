package com.salutia.service;

import java.util.List;

import com.salutia.dto.CardDto;
import com.salutia.dto.CardPricesDto;
import com.salutia.dto.CardUpdateDto;

public interface CardService {

    List<CardDto> getCards();

    CardDto updateCard(Long id, CardUpdateDto dto);

    CardDto updateCardPrices(Long id, CardPricesDto dto);
}