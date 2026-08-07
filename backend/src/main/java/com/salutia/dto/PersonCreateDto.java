package com.salutia.dto;

import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PersonCreateDto {

    private String name;
    private String email;
    private String cardNumber;
    private String zipcode;
    private String zipcode2;
    private String street;
    private String house;
    private String location;
    private String city;
    private String district;
    private String gender;
    private LocalDate birthDate;
    private Short identType;
    private String identNumber;
    private String nif;
    private String phone;
    private boolean paying;
    private Short status;
}
