package com.salutia.db;

import com.salutia.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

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

    private long insertClient() {
        return jdbcTemplate.queryForObject("INSERT INTO clients DEFAULT VALUES RETURNING id", Long.class);
    }

    private void insertPerson(long clientId, boolean isMain, String name) {
        jdbcTemplate.update(
                "INSERT INTO client_persons (client_id, is_main, name) VALUES (?, ?, ?)",
                clientId, isMain, name);
    }
}
