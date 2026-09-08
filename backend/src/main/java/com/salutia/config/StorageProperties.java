package com.salutia.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

import lombok.Getter;
import lombok.Setter;

// Primeiro @ConfigurationProperties do projeto: sete propriedades correlacionadas, onde o
// @Value do WebConfig já deixa de compensar.
@Getter
@Setter
@ConfigurationProperties("salutia.storage")
public class StorageProperties {

    private String bucket;

    private String region;

    // LocalStack em desenvolvimento; vazio em produção usa o endpoint real da AWS.
    private String endpoint;

    private String accessKey;

    private String secretKey;

    // Obrigatório com LocalStack (o SDK constrói bucket.localhost e o DNS falha);
    // false contra a AWS real. Daí ser propriedade e não constante.
    private boolean pathStyleAccess = false;

    private boolean createBucketOnStartup = false;

    private DataSize maxFileSize = DataSize.ofMegabytes(10);
}
