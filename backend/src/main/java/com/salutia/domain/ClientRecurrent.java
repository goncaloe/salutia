package com.salutia.domain;

import java.math.BigDecimal;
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
@Table(name = "client_recurrents")
@Getter
@Setter
public class ClientRecurrent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "client_id")
    private Long clientId;

    // "interval" é palavra reservada de SQL.
    @Column(name = "\"interval\"")
    private String interval;

    @Column(name = "recurrent")
    private BigDecimal recurrent;

    @Column(name = "activation")
    private BigDecimal activation;

    @Column(name = "total")
    private BigDecimal total;

    @Column(name = "paid")
    private BigDecimal paid;

    @Column(name = "invoiced")
    private BigDecimal invoiced;

    @Column(name = "credit")
    private BigDecimal credit;

    @Column(name = "start_at")
    private OffsetDateTime startAt;

    // Sem prefixo "is" no campo (como Client.cardSent, ClientPerson.main): o Lombok gera
    // isFirst()/setFirst(), e o Jackson despe o "is" do nome do getter na serialização de
    // qualquer forma - nomear o campo "isFirst" não mudaria o JSON produzido.
    @Column(name = "is_first")
    private boolean first;
}
