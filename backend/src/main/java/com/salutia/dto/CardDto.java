package com.salutia.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Getter;

@Getter
public class CardDto {

    private final Long id;
    private final String name;
    private final String code;
    private final BigDecimal activationPrice;
    private final Short status;
    private final List<CardPriceDto> prices;

    public CardDto(Long id, String name, String code, BigDecimal activationPrice, Short status,
            List<CardPriceDto> prices) {
        this.id = id;
        this.name = name;
        this.code = code;
        this.activationPrice = activationPrice;
        this.status = status;
        this.prices = prices;
    }
}
