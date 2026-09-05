package com.salutia.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import lombok.Getter;

@Getter
public class ClientPaymentDto {

    private final Long id;
    private final String method;
    private final BigDecimal amount;
    private final OffsetDateTime paidAt;
    private final OffsetDateTime createdAt;
    private final Short error;
    private final Short status;

    public ClientPaymentDto(Long id, String method, BigDecimal amount, OffsetDateTime paidAt,
            OffsetDateTime createdAt, Short error, Short status) {
        this.id = id;
        this.method = method;
        this.amount = amount;
        this.paidAt = paidAt;
        this.createdAt = createdAt;
        this.error = error;
        this.status = status;
    }
}
