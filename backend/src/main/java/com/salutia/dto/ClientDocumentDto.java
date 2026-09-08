package com.salutia.dto;

import java.time.OffsetDateTime;

import lombok.Getter;

@Getter
public class ClientDocumentDto {

    private final Long id;
    private final String filename;
    private final String description;
    private final String contentType;
    private final Long sizeBytes;
    private final OffsetDateTime createdAt;

    public ClientDocumentDto(Long id, String filename, String description, String contentType,
            Long sizeBytes, OffsetDateTime createdAt) {
        this.id = id;
        this.filename = filename;
        this.description = description;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.createdAt = createdAt;
    }
}
