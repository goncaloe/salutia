package com.salutia.config;

import java.net.URI;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.exception.SdkClientException;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3ClientBuilder;
import software.amazon.awssdk.services.s3.model.CreateBucketRequest;
import software.amazon.awssdk.services.s3.model.HeadBucketRequest;
import software.amazon.awssdk.services.s3.model.NoSuchBucketException;

@Configuration
@EnableConfigurationProperties(StorageProperties.class)
public class S3Config {

    private static final Logger log = LoggerFactory.getLogger(S3Config.class);

    @Bean
    public S3Client s3Client(StorageProperties props) {
        S3ClientBuilder builder = S3Client.builder()
                .region(Region.of(props.getRegion()))
                .forcePathStyle(props.isPathStyleAccess());
        if (StringUtils.hasText(props.getEndpoint())) {
            builder.endpointOverride(URI.create(props.getEndpoint()));
        }
        // Credenciais estáticas em desenvolvimento; sem access-key definida cai no
        // DefaultCredentialsProvider, que é o que produção quer (role da máquina).
        if (StringUtils.hasText(props.getAccessKey())) {
            builder.credentialsProvider(StaticCredentialsProvider.create(
                    AwsBasicCredentials.create(props.getAccessKey(), props.getSecretKey())));
        }
        return builder.build();
    }

    // Um único caminho de código para o docker compose e para os testes, em vez de um script
    // de init no contentor mais um execInContainer a dizer a mesma coisa.
    // Em dev o backend corre sem Docker nenhum (o Postgres é alojado): um runner que lance
    // mataria a aplicação inteira. Falhas de ligação avisam e continuam; as falhas de S3 em
    // tempo de pedido degradam para 503 no ClientDocumentServiceImpl.
    @Bean
    public ApplicationRunner createBucketOnStartup(S3Client s3Client, StorageProperties props) {
        return args -> {
            if (!props.isCreateBucketOnStartup() || !StringUtils.hasText(props.getBucket())) {
                return;
            }
            try {
                s3Client.headBucket(HeadBucketRequest.builder().bucket(props.getBucket()).build());
                log.debug("Bucket de armazenamento '{}' existe", props.getBucket());
            } catch (NoSuchBucketException e) {
                s3Client.createBucket(CreateBucketRequest.builder().bucket(props.getBucket()).build());
                log.info("Bucket de armazenamento '{}' criado", props.getBucket());
            } catch (SdkClientException e) {
                log.warn("Armazenamento de ficheiros indisponível no arranque: bucket '{}' não "
                        + "verificado nem criado", props.getBucket(), e);
            }
        };
    }
}
