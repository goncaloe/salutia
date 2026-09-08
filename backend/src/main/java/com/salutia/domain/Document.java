package com.salutia.domain;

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
@Table(name = "documents")
@Getter
@Setter
public class Document {

    public static final String ITEM_TYPE_CLIENT = "client";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "filename")
    private String filename;

    @Column(name = "path")
    private String path;

    @Column(name = "content_type")
    private String contentType;

    @Column(name = "size_bytes")
    private Long sizeBytes;

    @Column(name = "description")
    private String description;

    @Column(name = "item_type")
    private String itemType;

    @Column(name = "item_id")
    private Long itemId;

    // Sem fonte de verdade enquanto não houver autenticação: mapeado mas nunca escrito,
    // para não fabricar uma trilha de auditoria que depois não se distingue da real.
    @Column(name = "owner_id")
    private Long ownerId;

    // Flag de visibilidade de um portal de cliente que não existe: mapeado mas nunca escrito.
    @Column(name = "user_view")
    private boolean userView;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;
}
