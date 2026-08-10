package com.salutia.dto;

import lombok.Getter;

@Getter
public class ClientListDto {

    private final Long id;
    private final String mainPersonName;
    private final String nif;
    private final Long cardId;
    private final String cardName;
    private final Short totalPersons;
    private final boolean cardSent;
    private final Short status;

    public ClientListDto(Long id, String mainPersonName, String nif, Long cardId, String cardName,
            Short totalPersons, boolean cardSent, Short status) {
        this.id = id;
        this.mainPersonName = mainPersonName;
        this.nif = nif;
        this.cardId = cardId;
        this.cardName = cardName;
        this.totalPersons = totalPersons;
        this.cardSent = cardSent;
        this.status = status;
    }
}
