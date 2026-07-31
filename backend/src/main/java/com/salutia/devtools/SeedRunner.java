package com.salutia.devtools;

import java.time.OffsetDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.salutia.domain.User;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.UserRepository;

@Component
@Profile("seed")
public class SeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final FakeClientFactory fakeClientFactory;

    @Value("${seed.count:20}")
    private int seedCount;

    public SeedRunner(UserRepository userRepository, ClientRepository clientRepository,
            FakeClientFactory fakeClientFactory) {
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.fakeClientFactory = fakeClientFactory;
    }

    @Override
    public void run(String... args) {
        for (int i = 0; i < seedCount; i++) {
            OffsetDateTime createdAt = fakeClientFactory.randomTimestampWithinLastYears(3);
            User user = userRepository.save(fakeClientFactory.newUser(createdAt));
            clientRepository.save(fakeClientFactory.newClient(user.getId(), user.getName(), createdAt));
        }
        log.info("Seeded {} clientes fake (users+clients)", seedCount);
    }
}
