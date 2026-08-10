package com.salutia.dto;

import java.time.OffsetDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientContractDto {

    private Long agentId;
    private boolean cardSent;
    private OffsetDateTime startAt;
    private OffsetDateTime endAt;
    private boolean autoRenew;
    private Short status;
}
