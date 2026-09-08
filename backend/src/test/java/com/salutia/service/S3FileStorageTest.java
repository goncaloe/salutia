package com.salutia.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import com.salutia.config.StorageProperties;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.localstack.LocalStackContainer;
import org.testcontainers.utility.DockerImageName;

import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.CreateBucketRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;

// Contrato do adaptador S3, contra LocalStack. JUnit puro, sem contexto Spring e sem
// Postgres: não há razão para arrancar a aplicação inteira para testar quatro chamadas
// ao SDK.
@Testcontainers
class S3FileStorageTest {

    private static final String BUCKET = "salutia-test";

    @Container
    static final LocalStackContainer LOCALSTACK =
            new LocalStackContainer(DockerImageName.parse("localstack/localstack:4.13.0"))
                    .withServices("s3");

    private static S3FileStorage storage;
    private static S3Client s3;

    @BeforeAll
    static void setUp() {
        s3 = S3Client.builder()
                .endpointOverride(LOCALSTACK.getEndpoint())
                .region(Region.of(LOCALSTACK.getRegion()))
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(
                        LOCALSTACK.getAccessKey(), LOCALSTACK.getSecretKey())))
                .forcePathStyle(true)
                .build();
        s3.createBucket(CreateBucketRequest.builder().bucket(BUCKET).build());

        StorageProperties props = new StorageProperties();
        props.setBucket(BUCKET);
        storage = new S3FileStorage(s3, props);
    }

    @Test
    void guardaELeOsMesmosBytes() {
        byte[] bytes = "conteudo do ficheiro".getBytes(StandardCharsets.UTF_8);

        storage.put("clients/1/a.pdf", "application/pdf", bytes.length,
                new ByteArrayInputStream(bytes));

        StoredFile stored = storage.open("clients/1/a.pdf");
        assertThat(stored.getContentLength()).isEqualTo(bytes.length);
        assertThat(readAll(stored)).isEqualTo(bytes);
    }

    @Test
    void guardaOTipoDeConteudoNoObjeto() {
        storage.put("clients/1/b.txt", "text/plain", 5,
                new ByteArrayInputStream("texto".getBytes(StandardCharsets.UTF_8)));

        var head = s3.headObject(HeadObjectRequest.builder()
                .bucket(BUCKET).key("clients/1/b.txt").build());
        assertThat(head.contentType()).isEqualTo("text/plain");
    }

    @Test
    void apagarTornaOObjetoInacessivel() {
        storage.put("clients/1/c.txt", "text/plain", 1,
                new ByteArrayInputStream("x".getBytes(StandardCharsets.UTF_8)));
        storage.delete("clients/1/c.txt");

        assertThatExceptionOfType(StoredFileNotFoundException.class)
                .isThrownBy(() -> storage.open("clients/1/c.txt"));
    }

    @Test
    void lerChaveInexistenteLancaNotFound() {
        assertThatExceptionOfType(StoredFileNotFoundException.class)
                .isThrownBy(() -> storage.open("clients/1/inexistente.pdf"));
    }

    private byte[] readAll(StoredFile stored) {
        try (InputStream in = stored.getContent()) {
            return in.readAllBytes();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
