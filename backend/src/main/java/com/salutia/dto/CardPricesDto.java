package com.salutia.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CardPricesDto {

    private List<BigDecimal> prices;
}