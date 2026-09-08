package com.salutia.db;

import java.math.BigDecimal;
import java.util.Map;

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

    @Test
    void clientsRequireCard() {
        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> jdbcTemplate.update("INSERT INTO clients DEFAULT VALUES"));
    }

    @Test
    void cardPricesRejectsMinPersonsBelowZero() {
        long cardId = insertCard();

        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> insertCardPrice(cardId, 0, new BigDecimal("10.000")));
    }

    @Test
    void cardPricesRejectsDuplicateMinPersonsForSameCard() {
        long cardId = insertCard();
        insertCardPrice(cardId, 1, new BigDecimal("10.000"));

        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> insertCardPrice(cardId, 1, new BigDecimal("12.000")));
    }

    @Test
    void cardPricesAllowsSameMinPersonsForDifferentCards() {
        long cardIdA = insertCard();
        long cardIdB = insertCard();

        assertThatCode(() -> {
            insertCardPrice(cardIdA, 1, new BigDecimal("10.000"));
            insertCardPrice(cardIdB, 1, new BigDecimal("12.000"));
        }).doesNotThrowAnyException();
    }

    // A tabela documents persiste o tipo de conteúdo e o tamanho: a listagem precisa do tipo
    // por linha sem um headObject por documento, e o tamanho permite reconciliar a base de
    // dados com o armazenamento de objetos.
    @Test
    void documentsGuardaTipoDeConteudoETamanho() {
        jdbcTemplate.update(
                "INSERT INTO documents (filename, path, content_type, size_bytes, item_type, item_id) "
                        + "VALUES ('contrato.pdf', 'clients/1/x.pdf', 'application/pdf', 1234, 'client', ?)",
                1L);

        Map<String, Object> row = jdbcTemplate
                .queryForMap("SELECT content_type, size_bytes FROM documents WHERE item_type = 'client'");

        assertThat(row.get("content_type")).isEqualTo("application/pdf");
        assertThat(row.get("size_bytes")).isEqualTo(1234L);
    }

    private long insertClient() {
        long cardId = insertCard();
        return jdbcTemplate.queryForObject(
                "INSERT INTO clients (card_id) VALUES (?) RETURNING id", Long.class, cardId);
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

    private void insertCardPrice(long cardId, int minPersons, BigDecimal price) {
        jdbcTemplate.update(
                "INSERT INTO card_prices (card_id, min_persons, price) VALUES (?, ?, ?)",
                cardId, minPersons, price);
    }
}
