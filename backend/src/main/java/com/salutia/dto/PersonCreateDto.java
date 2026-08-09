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
    private String gender;
    private LocalDate birthDate;
    private Short identType;
    private String identNumber;
    private String nif;
    private String phone;
    private boolean paying;
    private Short status;
}
