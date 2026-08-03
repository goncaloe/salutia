package com.salutia.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientContractDto {

    private Long agentId;
    private BigDecimal price;
    private String paymentInterval;
    private String cardNumber;
    private boolean cardSent;
    private OffsetDateTime startAt;
    private OffsetDateTime endAt;
    private boolean autoRenew;
    private Short status;
}
