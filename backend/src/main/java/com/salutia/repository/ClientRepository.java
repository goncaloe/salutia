package com.salutia.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.salutia.domain.Client;
import com.salutia.dto.ClientListDto;

public interface ClientRepository extends JpaRepository<Client, Long> {

    @Query("""
            SELECT new com.salutia.dto.ClientListDto(c.id, u.name, c.nif, c.hasCard, k.id, k.name, c.totalClients, c.cardSent, c.status)
            FROM Client c
            JOIN User u ON c.userId = u.id
            LEFT JOIN Card k ON c.cardId = k.id
            ORDER BY c.id
            """)
    List<ClientListDto> findClientList();
}
