package com.salutia.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

import lombok.Getter;

@Getter
public class ClientRecurrentDto {

    private final Long id;
    private final String interval;
    private final BigDecimal recurrent;
    private final BigDecimal activation;
    private final BigDecimal total;
    private final BigDecimal paid;
    private final BigDecimal invoiced;
    private final BigDecimal credit;
    private final OffsetDateTime startAt;
    private final boolean first;
    private final List<ClientPaymentDto> payments;

    public ClientRecurrentDto(Long id, String interval, BigDecimal recurrent, BigDecimal activation,
            BigDecimal total, BigDecimal paid, BigDecimal invoiced, BigDecimal credit,
            OffsetDateTime startAt, boolean first, List<ClientPaymentDto> payments) {
        this.id = id;
        this.interval = interval;
        this.recurrent = recurrent;
        this.activation = activation;
        this.total = total;
        this.paid = paid;
        this.invoiced = invoiced;
        this.credit = credit;
        this.startAt = startAt;
        this.first = first;
        this.payments = payments;
    }
}
