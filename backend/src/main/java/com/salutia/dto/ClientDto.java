package com.salutia.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientDto {

    private Long id;
    private String type;
    private Long userId;
    private String userName;
    private Long agentId;
    private OffsetDateTime startAt;
    private OffsetDateTime endAt;
    private String bankHolder;
    private String bankName;
    private String bankBranch;
    private String nib;
    private String gender;
    private LocalDate birthDate;
    private Short identType;
    private String identNumber;
    private String nif;
    private Short civilStatus;
    private String zipcode;
    private String zipcode2;
    private String street;
    private String house;
    private String location;
    private String city;
    private String district;
    private String phone;
    private String job;
    private String paymentInterval;
    private Short totalClients;
    private Short totalPaying;
    private boolean paying;
    private BigDecimal price;
    private boolean hasCard;
    private Long cardId;
    private String cardNumber;
    private boolean cardSent;
    private boolean autoRenew;
    private String notes;
    private OffsetDateTime createdAt;
    private Short status;

    @JsonProperty("status_text")
    private String statusText;
}
