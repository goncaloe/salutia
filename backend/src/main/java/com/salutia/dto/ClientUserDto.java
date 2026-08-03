package com.salutia.dto;

import java.time.OffsetDateTime;

import lombok.Getter;

@Getter
public class ClientUserDto {

    private final Long id;
    private final String username;
    private final String email;
    private final String name;
    private final OffsetDateTime createdAt;
    private final OffsetDateTime updatedAt;
    private final Short status;

    public ClientUserDto(Long id, String username, String email, String name, OffsetDateTime createdAt,
            OffsetDateTime updatedAt, Short status) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.name = name;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.status = status;
    }
}
