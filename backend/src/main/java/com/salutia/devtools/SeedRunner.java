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
import com.salutia.repository.PersonRepository;
import com.salutia.repository.ClientRepository;
import com.salutia.service.ClientPricingService;

@Component
@Profile("seed")
public class SeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);

    private final ClientRepository clientRepository;
    private final PersonRepository personRepository;
    private final FakeClientFactory fakeClientFactory;
    private final ClientPricingService pricingService;

    @Value("${seed.count:20}")
    private int seedCount;

    public SeedRunner(ClientRepository clientRepository, PersonRepository personRepository,
            FakeClientFactory fakeClientFactory, ClientPricingService pricingService) {
        this.clientRepository = clientRepository;
        this.personRepository = personRepository;
        this.fakeClientFactory = fakeClientFactory;
        this.pricingService = pricingService;
    }

    @Override
    public void run(String... args) {
        for (int i = 0; i < seedCount; i++) {
            OffsetDateTime createdAt = fakeClientFactory.randomTimestampWithinLastYears(3);
            String bankHolder = fakeClientFactory.randomPersonName();

            Client client = clientRepository.save(fakeClientFactory.newClient(createdAt, bankHolder));

            personRepository.save(
                    fakeClientFactory.newClientPerson(client.getId(), client.getCardId(), true, createdAt));
            int secondaryCount = ThreadLocalRandom.current().nextInt(0, 4);
            for (int j = 0; j < secondaryCount; j++) {
                personRepository.save(
                        fakeClientFactory.newClientPerson(client.getId(), client.getCardId(), false, createdAt));
            }

            // price/totalPersons/totalPaying são derivados: recalcula depois de criar os
            // beneficiários e grava o cliente com os valores finais
            pricingService.recalculate(client);
            clientRepository.save(client);
        }
        log.info("Seeded {} clientes fake (clients+client_persons)", seedCount);
    }
}
