package com.salutia;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.localstack.LocalStackContainer;
import org.testcontainers.utility.DockerImageName;

// Ver nota: package novo do testcontainers-localstack 2.x. Importado só pelas classes de
// teste de documentos; as três classes originais não são tocadas e nunca veem o contentor.
@TestConfiguration(proxyBeanMethods = false)
public class LocalStackTestcontainersConfiguration {

    @Bean
    LocalStackContainer localStackContainer(DynamicPropertyRegistry registry) {
        LocalStackContainer container =
                new LocalStackContainer(DockerImageName.parse("localstack/localstack:4.13.0"))
                        .withServices("s3");
        registry.add("salutia.storage.endpoint", () -> container.getEndpoint().toString());
        registry.add("salutia.storage.region", container::getRegion);
        registry.add("salutia.storage.access-key", container::getAccessKey);
        registry.add("salutia.storage.secret-key", container::getSecretKey);
        registry.add("salutia.storage.bucket", () -> "salutia-test");
        return container;
    }
}
