package com.salutia.devtools;

import java.time.OffsetDateTime;
import java.util.concurrent.ThreadLocalRandom;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.salutia.domain.Client;
import com.salutia.repository.ClientPersonRepository;
import com.salutia.repository.ClientRepository;

@Component
@Profile("seed")
public class SeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);

    private final ClientRepository clientRepository;
    private final ClientPersonRepository clientPersonRepository;
    private final FakeClientFactory fakeClientFactory;

    @Value("${seed.count:20}")
    private int seedCount;

    public SeedRunner(ClientRepository clientRepository, ClientPersonRepository clientPersonRepository,
            FakeClientFactory fakeClientFactory) {
        this.clientRepository = clientRepository;
        this.clientPersonRepository = clientPersonRepository;
        this.fakeClientFactory = fakeClientFactory;
    }

    @Override
    public void run(String... args) {
        for (int i = 0; i < seedCount; i++) {
            OffsetDateTime createdAt = fakeClientFactory.randomTimestampWithinLastYears(3);
            String bankHolder = fakeClientFactory.randomPersonName();

            Client client = clientRepository.save(fakeClientFactory.newClient(createdAt, bankHolder));

            clientPersonRepository.save(fakeClientFactory.newClientPerson(client.getId(), true, createdAt));
            int secondaryCount = ThreadLocalRandom.current().nextInt(0, 4);
            for (int j = 0; j < secondaryCount; j++) {
                clientPersonRepository.save(fakeClientFactory.newClientPerson(client.getId(), false, createdAt));
            }
        }
        log.info("Seeded {} clientes fake (clients+client_persons)", seedCount);
    }
}
