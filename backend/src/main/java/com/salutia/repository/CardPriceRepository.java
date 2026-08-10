package com.salutia.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.CardPrice;

public interface CardPriceRepository extends JpaRepository<CardPrice, Long> {

    // Escalão aplicável: o de maior min_persons que ainda seja <= ao nº de pagantes ativos.
    Optional<CardPrice> findFirstByCardIdAndMinPersonsLessThanEqualOrderByMinPersonsDesc(
            Long cardId, Integer payingPersons);
}
