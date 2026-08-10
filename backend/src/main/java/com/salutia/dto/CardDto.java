package com.salutia.dto;

import java.math.BigDecimal;

import lombok.Getter;

@Getter
public class CardDto {

    private final Long id;
    private final String name;
    private final String code;
    private final BigDecimal activationPrice;
    private final Short status;

    public CardDto(Long id, String name, String code, BigDecimal activationPrice, Short status) {
        this.id = id;
        this.name = name;
        this.code = code;
        this.activationPrice = activationPrice;
        this.status = status;
    }
}
