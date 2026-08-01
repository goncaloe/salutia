package com.salutia.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.salutia.domain.Client;
import com.salutia.dto.ClientListDto;

public interface ClientRepository extends JpaRepository<Client, Long> {

    @Query(value = """
            SELECT new com.salutia.dto.ClientListDto(c.id, u.name, c.nif, c.hasCard, k.id, k.name, c.totalClients, c.cardSent, c.status)
            FROM Client c
            JOIN User u ON c.userId = u.id
            LEFT JOIN Card k ON c.cardId = k.id
            WHERE (:search IS NULL OR :search = ''
                OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(c.nif) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                OR CAST(c.id AS string) LIKE CONCAT('%', :search, '%'))
              AND (:statusCodes IS NULL OR c.status IN :statusCodes)
            ORDER BY c.id
            """,
            countQuery = """
            SELECT count(c)
            FROM Client c
            JOIN User u ON c.userId = u.id
            WHERE (:search IS NULL OR :search = ''
                OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(c.nif) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                OR CAST(c.id AS string) LIKE CONCAT('%', :search, '%'))
              AND (:statusCodes IS NULL OR c.status IN :statusCodes)
            """)
    Page<ClientListDto> findClientList(Pageable pageable, @Param("search") String search,
            @Param("statusCodes") List<Short> statusCodes);
}
