package com.salutia.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import lombok.Getter;

@Getter
public class ClientPersonDto {

    private final Long id;
    private final boolean main;
    private final String name;
    private final String email;
    private final String cardNumber;
    private final String zipcode;
    private final String zipcode2;
    private final String street;
    private final String house;
    private final String location;
    private final String city;
    private final String district;
    private final String gender;
    private final LocalDate birthDate;
    private final Short identType;
    private final String identNumber;
    private final String nif;
    private final String phone;
    private final boolean paying;
    private final Short status;
    private final OffsetDateTime createdAt;

    public ClientPersonDto(Long id, boolean main, String name, String email, String cardNumber, String zipcode,
            String zipcode2, String street, String house, String location, String city, String district,
            String gender, LocalDate birthDate, Short identType, String identNumber, String nif, String phone,
            boolean paying, Short status, OffsetDateTime createdAt) {
        this.id = id;
        this.main = main;
        this.name = name;
        this.email = email;
        this.cardNumber = cardNumber;
        this.zipcode = zipcode;
        this.zipcode2 = zipcode2;
        this.street = street;
        this.house = house;
        this.location = location;
        this.city = city;
        this.district = district;
        this.gender = gender;
        this.birthDate = birthDate;
        this.identType = identType;
        this.identNumber = identNumber;
        this.nif = nif;
        this.phone = phone;
        this.paying = paying;
        this.status = status;
        this.createdAt = createdAt;
    }
}
