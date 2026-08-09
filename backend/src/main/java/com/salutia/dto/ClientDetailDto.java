package com.salutia.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

import lombok.Getter;

@Getter
public class ClientDetailDto {

    private final Long id;
    private final Long agentId;
    private final OffsetDateTime startAt;
    private final OffsetDateTime endAt;
    private final String bankHolder;
    private final String bankName;
    private final String bankBranch;
    private final String nib;
    private final String zipcode;
    private final String zipcode2;
    private final String street;
    private final String house;
    private final String location;
    private final String city;
    private final String district;
    private final Short civilStatus;
    private final String job;
    private final String paymentInterval;
    private final Short totalClients;
    private final Short totalPaying;
    private final BigDecimal price;
    private final boolean hasCard;
    private final boolean cardSent;
    private final boolean autoRenew;
    private final String notes;
    private final OffsetDateTime createdAt;
    private final Short status;
    private final ClientCardDto card;
    private final List<PersonDto> persons;

    public ClientDetailDto(Long id, Long agentId, OffsetDateTime startAt, OffsetDateTime endAt,
            String bankHolder, String bankName, String bankBranch, String nib, String zipcode, String zipcode2,
            String street, String house, String location, String city, String district, Short civilStatus,
            String job, String paymentInterval, Short totalClients, Short totalPaying, BigDecimal price,
            boolean hasCard, boolean cardSent, boolean autoRenew, String notes,
            OffsetDateTime createdAt, Short status, ClientCardDto card, List<PersonDto> persons) {
        this.id = id;
        this.agentId = agentId;
        this.startAt = startAt;
        this.endAt = endAt;
        this.bankHolder = bankHolder;
        this.bankName = bankName;
        this.bankBranch = bankBranch;
        this.nib = nib;
        this.zipcode = zipcode;
        this.zipcode2 = zipcode2;
        this.street = street;
        this.house = house;
        this.location = location;
        this.city = city;
        this.district = district;
        this.civilStatus = civilStatus;
        this.job = job;
        this.paymentInterval = paymentInterval;
        this.totalClients = totalClients;
        this.totalPaying = totalPaying;
        this.price = price;
        this.hasCard = hasCard;
        this.cardSent = cardSent;
        this.autoRenew = autoRenew;
        this.notes = notes;
        this.createdAt = createdAt;
        this.status = status;
        this.card = card;
        this.persons = persons;
    }
}
