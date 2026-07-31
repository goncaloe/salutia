package com.salutia.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import com.salutia.enums.ClientStatus;

import lombok.Getter;

@Getter
public class ClientListDto {

    private final Long id;
    private final String userName;
    private final String nif;
    private final boolean hasCard;
    private final Long cardId;
    private final String cardName;
    private final Short totalClients;
    private final boolean cardSent;

    @JsonProperty("status_text")
    private final String statusText;

    public ClientListDto(Long id, String userName, String nif, boolean hasCard, Long cardId, String cardName,
            Short totalClients, boolean cardSent, Short status) {
        this.id = id;
        this.userName = userName;
        this.nif = nif;
        this.hasCard = hasCard;
        this.cardId = cardId;
        this.cardName = cardName;
        this.totalClients = totalClients;
        this.cardSent = cardSent;
        ClientStatus resolved = ClientStatus.fromCode(status);
        this.statusText = resolved == null ? "-" : resolved.getLabel();
    }
}
