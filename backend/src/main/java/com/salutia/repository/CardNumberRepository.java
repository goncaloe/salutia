package com.salutia.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CardNumberRepository {

    private final JdbcTemplate jdbcTemplate;

    public CardNumberRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Avança a sequência do card de forma atómica: o UPDATE toma lock de linha até ao
    // commit, serializando pedidos concorrentes para o mesmo cardId.
    public Long assignNextCardNumber(Long cardId) {
        return jdbcTemplate.queryForObject(
                "UPDATE cards SET card_number = card_number + 1 "
                        + "WHERE id = ? RETURNING card_number - 1",
                Long.class, cardId);
    }
}
