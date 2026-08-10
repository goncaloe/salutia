package com.salutia.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.CardPrice;

public interface CardPriceRepository extends JpaRepository<CardPrice, Long> {

    // Escalão aplicável: o de maior min_persons que ainda seja <= ao nº de pagantes ativos.
    Optional<CardPrice> findFirstByCardIdAndMinPersonsLessThanEqualOrderByMinPersonsDesc(
            Long cardId, Integer payingPersons);

    // Carrega todos os escalões de todos os cartões numa query (listagem do catálogo, sem N+1).
    List<CardPrice> findAllByOrderByCardIdAscMinPersonsAsc();

    List<CardPrice> findByCardIdOrderByMinPersonsAsc(Long cardId);

    void deleteByCardId(Long cardId);
}
