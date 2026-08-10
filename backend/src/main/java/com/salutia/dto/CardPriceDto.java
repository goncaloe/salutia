package com.salutia.dto;

import java.math.BigDecimal;

import lombok.Getter;

@Getter
public class CardPriceDto {

    private final Integer minPersons;
    private final BigDecimal price;

    public CardPriceDto(Integer minPersons, BigDecimal price) {
        this.minPersons = minPersons;
        this.price = price;
    }
}