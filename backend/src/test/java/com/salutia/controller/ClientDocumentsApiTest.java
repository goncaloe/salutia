package com.salutia.controller;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;

import com.salutia.LocalStackTestcontainersConfiguration;
import com.salutia.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

// Caminho feliz ponta a ponta contra Postgres e LocalStack reais: é esta classe que prova o
// binding multipart e o streaming do download. As regras de validação ficam no
// ClientDocumentsTest, contra armazenamento em memória.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
@Import({ TestcontainersConfiguration.class, LocalStackTestcontainersConfiguration.class })
class ClientDocumentsApiTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private long clientId;

    @BeforeEach
    void createClient() {
        long cardId = jdbcTemplate
                .queryForObject("INSERT INTO cards DEFAULT VALUES RETURNING id", Long.class);
        clientId = jdbcTemplate.queryForObject(
                "INSERT INTO clients (card_id) VALUES (?) RETURNING id", Long.class, cardId);
    }

    @Test
    void uploadMultipartReturns201AndDto() {
        ResponseEntity<String> response = upload("contrato.pdf", "Contrato assinado",
                "conteudo".getBytes(StandardCharsets.UTF_8));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody())
                .contains("\"filename\":\"contrato.pdf\"")
                .contains("\"description\":\"Contrato assinado\"")
                .contains("\"contentType\":\"application/pdf\"")
                .contains("\"sizeBytes\":8");
    }

    @Test
    void getContentServesExactBytesWithDisposition() {
        String filename = "Contrato Ação.pdf";
        byte[] bytes = "PDFBYTES-VALORES-EXATOS".getBytes(StandardCharsets.UTF_8);
        upload(filename, "Descrição", bytes);

        ResponseEntity<byte[]> response = restTemplate
                .getForEntity(urlOf("/" + latestDocumentId() + "/content"), byte[].class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getHeaders().getContentType())
                .isEqualTo(MediaType.parseMediaType("application/pdf"));
        assertThat(response.getHeaders().getContentLength()).isEqualTo(bytes.length);
        assertThat(response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION))
                .startsWith("inline")
                .contains("filename*=UTF-8''Contrato%20A");
        assertThat(response.getHeaders().getFirst("X-Content-Type-Options")).isEqualTo("nosniff");
        assertThat(response.getBody()).isEqualTo(bytes);
    }

    @Test
    void downloadParamGivesAttachmentDisposition() {
        upload("contrato.pdf", "Contrato", "conteudo".getBytes(StandardCharsets.UTF_8));

        ResponseEntity<byte[]> response = restTemplate
                .getForEntity(urlOf("/" + latestDocumentId() + "/content?download=true"), byte[].class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION))
                .startsWith("attachment");
    }

    @Test
    void deleteReturns204AndContentBecomes404() {
        upload("contrato.pdf", "Contrato", "conteudo".getBytes(StandardCharsets.UTF_8));
        long documentId = latestDocumentId();

        restTemplate.delete(urlOf("/" + documentId));
        assertThat(restTemplate
                .getForEntity(urlOf("/" + documentId + "/content"), byte[].class).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void contentOfAnotherClientReturns404() {
        upload("contrato.pdf", "Contrato", "conteudo".getBytes(StandardCharsets.UTF_8));
        long documentId = latestDocumentId();

        long otherCardId = jdbcTemplate
                .queryForObject("INSERT INTO cards DEFAULT VALUES RETURNING id", Long.class);
        long otherClientId = jdbcTemplate.queryForObject(
                "INSERT INTO clients (card_id) VALUES (?) RETURNING id", Long.class, otherCardId);

        assertThat(restTemplate
                .getForEntity(urlOf(otherClientId, "/" + documentId + "/content"), byte[].class)
                .getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void oversizedMultipartGives413() {
        byte[] tooBig = new byte[13 * 1024 * 1024];

        ResponseEntity<String> response = upload("grande.pdf", "Grande", tooBig);

        assertThat(response.getStatusCode().value()).isEqualTo(413);
    }

    private ResponseEntity<String> upload(String filename, String description, byte[] bytes) {
        ByteArrayResource filePart = new ByteArrayResource(bytes) {
            @Override
            public String getFilename() {
                return filename;
            }
        };
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", filePart);
        body.add("description", description);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        return restTemplate.postForEntity(urlOf(""),
                new HttpEntity<>(body, headers), String.class);
    }

    private long latestDocumentId() {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM documents WHERE item_type = 'client' AND item_id = ? "
                        + "ORDER BY id DESC LIMIT 1",
                Long.class, clientId);
    }

    private String urlOf(String suffix) {
        return urlOf(clientId, suffix);
    }

    private String urlOf(long targetClientId, String suffix) {
        return "/api/clients/" + targetClientId + "/documents" + suffix;
    }
}
