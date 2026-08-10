package com.salutia.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import com.salutia.domain.Client;

public interface ClientRepository extends JpaRepository<Client, Long>, JpaSpecificationExecutor<Client> {

    @Query("select c from Client c left join fetch c.card where c.id = :id")
    Optional<Client> findByIdWithCard(Long id);

    // Contratos de um cartão, para o recálculo em massa quando o tarifário muda.
    List<Client> findAllByCardId(Long cardId);
}
