package com.salutia.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CardUpdateDto {

    private String name;
    private String code;
    private BigDecimal activationPrice;
}