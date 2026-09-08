package com.salutia;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.localstack.LocalStackContainer;
import org.testcontainers.utility.DockerImageName;

// Importado só pelas classes de teste de documentos; as três classes originais não são
// tocadas e nunca veem o contentor.
//
// Nota: a tag localstack 2026.08.1 planeada passou a exigir token de licença no arranque
// (exit 55); usar 4.13.0. E o Spring Boot não tem @ServiceConnection para LocalStack
// (é do Spring Cloud AWS), daí o DynamicPropertyRegistrar.
@TestConfiguration(proxyBeanMethods = false)
public class LocalStackTestcontainersConfiguration {

    @Bean
    LocalStackContainer localStackContainer() {
        return new LocalStackContainer(DockerImageName.parse("localstack/localstack:4.13.0"))
                .withServices("s3");
    }

    @Bean
    DynamicPropertyRegistrar salutiaStorageProperties(LocalStackContainer container) {
        return registry -> {
            registry.add("salutia.storage.endpoint", () -> container.getEndpoint().toString());
            registry.add("salutia.storage.region", container::getRegion);
            registry.add("salutia.storage.access-key", container::getAccessKey);
            registry.add("salutia.storage.secret-key", container::getSecretKey);
            registry.add("salutia.storage.bucket", () -> "salutia-test");
        };
    }
}
