package com.salutia.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

import lombok.Getter;

@Getter
public class ClientDetailDto {

    private final Long id;
    private final String type;
    private final Long agentId;
    private final OffsetDateTime startAt;
    private final OffsetDateTime endAt;
    private final String bankHolder;
    private final String bankName;
    private final String bankBranch;
    private final String nib;
    private final String gender;
    private final LocalDate birthDate;
    private final Short identType;
    private final String identNumber;
    private final String nif;
    private final Short civilStatus;
    private final String zipcode;
    private final String zipcode2;
    private final String street;
    private final String house;
    private final String location;
    private final String city;
    private final String district;
    private final String phone;
    private final String job;
    private final String paymentInterval;
    private final Short totalClients;
    private final Short totalPaying;
    private final boolean paying;
    private final BigDecimal price;
    private final boolean hasCard;
    private final String cardNumber;
    private final boolean cardSent;
    private final boolean autoRenew;
    private final String notes;
    private final OffsetDateTime createdAt;
    private final Short status;
    private final ClientUserDto user;
    private final ClientCardDto card;

    public ClientDetailDto(Long id, String type, Long agentId, OffsetDateTime startAt, OffsetDateTime endAt,
            String bankHolder, String bankName, String bankBranch, String nib, String gender, LocalDate birthDate,
            Short identType, String identNumber, String nif, Short civilStatus, String zipcode, String zipcode2,
            String street, String house, String location, String city, String district, String phone, String job,
            String paymentInterval, Short totalClients, Short totalPaying, boolean paying, BigDecimal price,
            boolean hasCard, String cardNumber, boolean cardSent, boolean autoRenew, String notes,
            OffsetDateTime createdAt, Short status, ClientUserDto user, ClientCardDto card) {
        this.id = id;
        this.type = type;
        this.agentId = agentId;
        this.startAt = startAt;
        this.endAt = endAt;
        this.bankHolder = bankHolder;
        this.bankName = bankName;
        this.bankBranch = bankBranch;
        this.nib = nib;
        this.gender = gender;
        this.birthDate = birthDate;
        this.identType = identType;
        this.identNumber = identNumber;
        this.nif = nif;
        this.civilStatus = civilStatus;
        this.zipcode = zipcode;
        this.zipcode2 = zipcode2;
        this.street = street;
        this.house = house;
        this.location = location;
        this.city = city;
        this.district = district;
        this.phone = phone;
        this.job = job;
        this.paymentInterval = paymentInterval;
        this.totalClients = totalClients;
        this.totalPaying = totalPaying;
        this.paying = paying;
        this.price = price;
        this.hasCard = hasCard;
        this.cardNumber = cardNumber;
        this.cardSent = cardSent;
        this.autoRenew = autoRenew;
        this.notes = notes;
        this.createdAt = createdAt;
        this.status = status;
        this.user = user;
        this.card = card;
    }
}
