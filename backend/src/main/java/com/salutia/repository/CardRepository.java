package com.salutia.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.Card;

public interface CardRepository extends JpaRepository<Card, Long> {

    List<Card> findAllByOrderByNameAsc();
}
