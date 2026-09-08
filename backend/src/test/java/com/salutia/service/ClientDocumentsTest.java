package com.salutia.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.io.ByteArrayInputStream;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

import com.salutia.TestcontainersConfiguration;
import com.salutia.dto.ClientDocumentDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.EntityManager;

// Regras do separador de documentos, contra Postgres real e armazenamento em memória.
// O contrato do adaptador S3 em si testa-se em S3FileStorageTest, sem contexto Spring.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@Import({ TestcontainersConfiguration.class, ClientDocumentsTest.InMemoryStorageConfig.class })
@Transactional
class ClientDocumentsTest {

    private static final long LIMIT_BYTES = 10L * 1024 * 1024;

    @TestConfiguration(proxyBeanMethods = false)
    static class InMemoryStorageConfig {

        @Bean
        @Primary
        FileStorage inMemoryFileStorage() {
            return new InMemoryFileStorage();
        }
    }

    @Autowired
    private ClientDocumentService documentService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private FileStorage fileStorage;

    private InMemoryFileStorage storage() {
        return (InMemoryFileStorage) fileStorage;
    }

    // ---------- listagem ----------

    @Test
    void emptyListWhenClientHasNoDocuments() {
        long clientId = insertClient();

        assertThat(documentService.getDocuments(clientId)).isEmpty();
    }

    @Test
    void listsDocumentsMostRecentFirst() {
        long clientId = insertClient();
        upload(clientId, "primeiro.pdf", "Primeiro");
        upload(clientId, "segundo.pdf", "Segundo");

        List<ClientDocumentDto> documents = documentService.getDocuments(clientId);

        assertThat(documents).hasSize(2);
        assertThat(documents.get(0).getFilename()).isEqualTo("segundo.pdf");
        assertThat(documents.get(1).getFilename()).isEqualTo("primeiro.pdf");
    }

    @Test
    void doesNotReturnDocumentsOfAnotherClient() {
        long clientId = insertClient();
        long otherClientId = insertClient();
        upload(otherClientId, "alheio.pdf", "De outro cliente");

        assertThat(documentService.getDocuments(clientId)).isEmpty();
    }

    @Test
    void missingClientReturnsNotFound() {
        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> documentService.getDocuments(999_999L))
                .matches(e -> e.getStatusCode() == HttpStatus.NOT_FOUND);
    }

    // ---------- validação do upload ----------

    @Test
    void rejectsExtensionOutsideWhitelist() {
        long clientId = insertClient();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> upload(clientId, "programa.exe", "Executavel"))
                .matches(e -> e.getStatusCode() == HttpStatus.UNSUPPORTED_MEDIA_TYPE);
    }

    @Test
    void rejectsFileAboveTenMegabytes() {
        long clientId = insertClient();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> upload(clientId, "grande.pdf", new byte[(int) (LIMIT_BYTES + 1)]))
                .matches(e -> e.getStatusCode() == HttpStatus.PAYLOAD_TOO_LARGE);
    }

    @Test
    void rejectsEmptyFile() {
        long clientId = insertClient();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> upload(clientId, "vazio.pdf", new byte[0]))
                .matches(e -> e.getStatusCode() == HttpStatus.BAD_REQUEST);
    }

    @Test
    void rejectsDescriptionOver255Characters() {
        long clientId = insertClient();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> upload(clientId, "contrato.pdf", "d".repeat(256)))
                .matches(e -> e.getStatusCode() == HttpStatus.BAD_REQUEST);
    }

    @Test
    void rejectsFilenameOver255Characters() {
        long clientId = insertClient();

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> upload(clientId, "f".repeat(256) + ".pdf", "Nome longo"))
                .matches(e -> e.getStatusCode() == HttpStatus.BAD_REQUEST);
    }

    @Test
    void storesNameDescriptionAndContentType() {
        long clientId = insertClient();

        ClientDocumentDto dto = upload(clientId, "Contrato Ação.pdf", "Contrato assinado");

        assertThat(dto.getFilename()).isEqualTo("Contrato Ação.pdf");
        assertThat(dto.getDescription()).isEqualTo("Contrato assinado");
        assertThat(dto.getContentType()).isEqualTo("application/pdf");
        assertThat(dto.getSizeBytes()).isEqualTo(8L);
        assertThat(dto.getCreatedAt()).isNotNull();

        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT content_type, size_bytes, item_type, item_id FROM documents WHERE id = ?",
                dto.getId());
        assertThat(row.get("content_type")).isEqualTo("application/pdf");
        assertThat(row.get("size_bytes")).isEqualTo(8L);
        assertThat(row.get("item_type")).isEqualTo("client");
        assertThat(((Number) row.get("item_id")).longValue()).isEqualTo(clientId);
    }

    // ---------- chave S3 ----------

    @Test
    void generatesDistinctKeysForFilesWithSameName() {
        long clientId = insertClient();
        ClientDocumentDto first = upload(clientId, "contrato.pdf", "Primeiro");
        ClientDocumentDto second = upload(clientId, "contrato.pdf", "Segundo");

        assertThat(pathOf(first.getId())).isNotEqualTo(pathOf(second.getId()));
    }

    @Test
    void preservesExtensionInKey() {
        long clientId = insertClient();
        ClientDocumentDto dto = upload(clientId, "folio.xlsx", "Folha");

        assertThat(pathOf(dto.getId())).endsWith(".xlsx");
    }

    @Test
    void keyStartsWithClientPrefix() {
        long clientId = insertClient();
        ClientDocumentDto dto = upload(clientId, "contrato.pdf", "Contrato");

        assertThat(pathOf(dto.getId())).startsWith("clients/" + clientId + "/");
        // O nome original nunca entra na chave.
        assertThat(pathOf(dto.getId())).doesNotContain("contrato");
    }

    // ---------- apagar ----------

    @Test
    void deleteRemovesRowAndObject() {
        long clientId = insertClient();
        ClientDocumentDto dto = upload(clientId, "contrato.pdf", "Contrato");
        String key = pathOf(dto.getId());
        assertThat(storage().contains(key)).isTrue();

        documentService.delete(clientId, dto.getId());
        // O DELETE do JPA só chega à base de dados no flush; o count via JdbcTemplate
        // não dispara auto-flush.
        entityManager.flush();

        assertThat(storage().contains(key)).isFalse();
        assertThat(jdbcTemplate.queryForObject(
                "SELECT count(*) FROM documents WHERE id = ?", Long.class, dto.getId())).isZero();
    }

    @Test
    void deletingDocumentOfAnotherClientReturnsNotFound() {
        long clientId = insertClient();
        long otherClientId = insertClient();
        ClientDocumentDto dto = upload(otherClientId, "alheio.pdf", "De outro cliente");

        assertThatExceptionOfType(ResponseStatusException.class)
                .isThrownBy(() -> documentService.delete(clientId, dto.getId()))
                .matches(e -> e.getStatusCode() == HttpStatus.NOT_FOUND);
    }

    // ---------- helpers ----------

    private long insertClient() {
        long cardId = jdbcTemplate
                .queryForObject("INSERT INTO cards DEFAULT VALUES RETURNING id", Long.class);
        return jdbcTemplate.queryForObject(
                "INSERT INTO clients (card_id) VALUES (?) RETURNING id", Long.class, cardId);
    }

    private ClientDocumentDto upload(long clientId, String filename, String description) {
        return upload(clientId, filename, description, "conteudo".getBytes());
    }

    private ClientDocumentDto upload(long clientId, String filename, byte[] content) {
        return upload(clientId, filename, "Conteudo", content);
    }

    private ClientDocumentDto upload(long clientId, String filename, String description, byte[] content) {
        try {
            MockMultipartFile file = new MockMultipartFile("file", filename,
                    "application/octet-stream", new ByteArrayInputStream(content));
            return documentService.upload(clientId, file, description);
        } catch (java.io.IOException e) {
            throw new IllegalStateException(e);
        }
    }

    private String pathOf(long documentId) {
        return jdbcTemplate.queryForObject("SELECT path FROM documents WHERE id = ?", String.class, documentId);
    }
}
