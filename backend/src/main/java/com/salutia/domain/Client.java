package com.salutia.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "clients")
@Getter
@Setter
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "type")
    private String type;

    @Column(name = "user_id")
    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @Column(name = "agent_id")
    private Long agentId;

    @Column(name = "start_at")
    private OffsetDateTime startAt;

    @Column(name = "end_at")
    private OffsetDateTime endAt;

    @Column(name = "bank_holder")
    private String bankHolder;

    @Column(name = "bank_name")
    private String bankName;

    @Column(name = "bank_branch")
    private String bankBranch;

    @Column(name = "nib")
    private String nib;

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

    @Column(name = "civil_status")
    private Short civilStatus;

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

    @Column(name = "phone")
    private String phone;

    @Column(name = "job")
    private String job;

    @Column(name = "payment_interval")
    private String paymentInterval;

    @Column(name = "total_clients")
    private Short totalClients;

    @Column(name = "total_paying")
    private Short totalPaying;

    @Column(name = "is_paying")
    private boolean paying;

    @Column(name = "price")
    private BigDecimal price;

    @Column(name = "has_card")
    private boolean hasCard;

    @Column(name = "card_id")
    private Long cardId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id", insertable = false, updatable = false)
    private Card card;

    @Column(name = "card_number")
    private String cardNumber;

    @Column(name = "card_sent")
    private boolean cardSent;

    @Column(name = "auto_renew")
    private boolean autoRenew;

    @Column(name = "notes")
    private String notes;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @Column(name = "status")
    private Short status;
}
