package com.salutia.dto;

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
    private final String status;

    public ClientListDto(Long id, String userName, String nif, boolean hasCard, Long cardId, String cardName,
            Short totalClients, boolean cardSent, Short statusCode) {
        this.id = id;
        this.userName = userName;
        this.nif = nif;
        this.hasCard = hasCard;
        this.cardId = cardId;
        this.cardName = cardName;
        this.totalClients = totalClients;
        this.cardSent = cardSent;
        ClientStatus resolved = ClientStatus.fromCode(statusCode);
        this.status = resolved == null ? null : resolved.name();
    }
}
