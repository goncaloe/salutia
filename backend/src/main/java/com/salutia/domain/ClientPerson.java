package com.salutia.domain;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "client_persons")
@Getter
@Setter
public class ClientPerson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "client_id")
    private Long clientId;

    @Column(name = "is_main")
    private boolean main;

    @Column(name = "name")
    private String name;

    @Column(name = "email")
    private String email;

    @Column(name = "card_number")
    private Long cardNumber;

    @Column(name = "zipcode")
    private String zipcode;

    @Column(name = "zipcode2")
    private String zipcode2;

    @Column(name = "street")
    private String street;

    @Column(name = "house")
    private String house;

    @Column(name = "location")
    private String location;

    @Column(name = "city")
    private String city;

    @Column(name = "district")
    private String district;

    @Column(name = "gender")
    private String gender;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(name = "ident_type")
    private Short identType;

    @Column(name = "ident_number")
    private String identNumber;

    @Column(name = "nif")
    private String nif;

    @Column(name = "phone")
    private String phone;

    @Column(name = "is_paying")
    private boolean paying;

    @Column(name = "status")
    private Short status;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;
}
