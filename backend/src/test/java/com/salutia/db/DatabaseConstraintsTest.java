package com.salutia.db;

import com.salutia.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

// Testa invariantes garantidas pelo schema (constraints/índices) contra um Postgres real.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@Import(TestcontainersConfiguration.class)
@Transactional
class DatabaseConstraintsTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void clientPersonsAllowsAtMostOneMainPerClient() {
        long clientId = insertClient();
        insertPerson(clientId, true, "Titular");

        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> insertPerson(clientId, true, "Segundo Titular"));
    }

    @Test
    void clientPersonsAllowsMultipleNonMainPerClient() {
        long clientId = insertClient();

        assertThatCode(() -> {
            insertPerson(clientId, false, "Beneficiário 1");
            insertPerson(clientId, false, "Beneficiário 2");
        }).doesNotThrowAnyException();
    }

    @Test
    void clientPersonsAllowsOneMainPerClientAcrossDifferentClients() {
        long clientA = insertClient();
        long clientB = insertClient();

        assertThatCode(() -> {
            insertPerson(clientA, true, "Titular A");
            insertPerson(clientB, true, "Titular B");
        }).doesNotThrowAnyException();
    }

    @Test
    void cardsNextCardNumberAdvancesAtomicallyAndConsecutively() {
        long cardId = insertCard();

        long first = nextCardNumber(cardId);
        long second = nextCardNumber(cardId);

        assertThat(second).isEqualTo(first + 1);
    }

    @Test
    void clientPersonsRejectsDuplicateCardNumberForSameCard() {
        long cardId = insertCard();
        long clientId = insertClient();
        insertPersonWithCard(clientId, cardId, 100L, "Beneficiário 1");

        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> insertPersonWithCard(clientId, cardId, 100L, "Beneficiário 2"));
    }

    @Test
    void clientPersonsAllowsSameCardNumberForDifferentCards() {
        long cardIdA = insertCard();
        long cardIdB = insertCard();
        long clientId = insertClient();

        assertThatCode(() -> {
            insertPersonWithCard(clientId, cardIdA, 100L, "Beneficiário A");
            insertPersonWithCard(clientId, cardIdB, 100L, "Beneficiário B");
        }).doesNotThrowAnyException();
    }

    private long insertClient() {
        return jdbcTemplate.queryForObject("INSERT INTO clients DEFAULT VALUES RETURNING id", Long.class);
    }

    private void insertPerson(long clientId, boolean isMain, String name) {
        jdbcTemplate.update(
                "INSERT INTO client_persons (client_id, is_main, name) VALUES (?, ?, ?)",
                clientId, isMain, name);
    }

    private long insertCard() {
        return jdbcTemplate.queryForObject("INSERT INTO cards DEFAULT VALUES RETURNING id", Long.class);
    }

    private long nextCardNumber(long cardId) {
        return jdbcTemplate.queryForObject(
                "UPDATE cards SET card_number = card_number + 1 WHERE id = ? RETURNING card_number - 1",
                Long.class, cardId);
    }

    private void insertPersonWithCard(long clientId, long cardId, long cardNumber, String name) {
        jdbcTemplate.update(
                "INSERT INTO client_persons (client_id, card_id, card_number, name) VALUES (?, ?, ?, ?)",
                clientId, cardId, cardNumber, name);
    }
}
