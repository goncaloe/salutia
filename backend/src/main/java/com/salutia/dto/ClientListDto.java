package com.salutia.dto;

import lombok.Getter;

@Getter
public class ClientListDto {

    private final Long id;
    private final String mainPersonName;
    private final String nif;
    private final boolean hasCard;
    private final Long cardId;
    private final String cardName;
    private final Short totalClients;
    private final boolean cardSent;
    private final Short status;

    public ClientListDto(Long id, String mainPersonName, String nif, boolean hasCard, Long cardId, String cardName,
            Short totalClients, boolean cardSent, Short status) {
        this.id = id;
        this.mainPersonName = mainPersonName;
        this.nif = nif;
        this.hasCard = hasCard;
        this.cardId = cardId;
        this.cardName = cardName;
        this.totalClients = totalClients;
        this.cardSent = cardSent;
        this.status = status;
    }
}
