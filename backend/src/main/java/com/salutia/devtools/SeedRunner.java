package com.salutia.devtools;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.salutia.domain.Card;
import com.salutia.domain.Client;
import com.salutia.domain.ClientRecurrent;
import com.salutia.enums.PaymentError;
import com.salutia.enums.PaymentMethod;
import com.salutia.enums.PaymentStatus;
import com.salutia.enums.RecurrentInterval;
import com.salutia.repository.CardRepository;
import com.salutia.repository.ClientPaymentRepository;
import com.salutia.repository.ClientRecurrentRepository;
import com.salutia.repository.PersonRepository;
import com.salutia.repository.ClientRepository;
import com.salutia.service.ClientPricingService;

@Component
@Profile("seed")
public class SeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);

    // Ciclo de cenários de cobrança aplicado às recorrentes já facturadas (todas menos a mais
    // recente de cada série, que fica AWAITING): garante que qualquer cliente com pelo menos 4
    // recorrentes facturadas mostra os 3 casos que as variantes têm de saber desenhar.
    private enum PaymentScenario {
        PAID_FIRST_TRY,
        FAILED_RECOVERED,
        PARTIAL_PAID,
    }

    private static final PaymentScenario[] PAYMENT_SCENARIO_CYCLE = {
        PaymentScenario.PAID_FIRST_TRY,
        PaymentScenario.FAILED_RECOVERED,
        PaymentScenario.PAID_FIRST_TRY,
        PaymentScenario.PARTIAL_PAID,
    };

    private static final BigDecimal PARTIAL_PAYMENT_RATIO = new BigDecimal("0.80");

    private final ClientRepository clientRepository;
    private final PersonRepository personRepository;
    private final CardRepository cardRepository;
    private final ClientRecurrentRepository clientRecurrentRepository;
    private final ClientPaymentRepository clientPaymentRepository;
    private final FakeClientFactory fakeClientFactory;
    private final ClientPricingService pricingService;

    @Value("${seed.count:20}")
    private int seedCount;

    public SeedRunner(ClientRepository clientRepository, PersonRepository personRepository,
            CardRepository cardRepository, ClientRecurrentRepository clientRecurrentRepository,
            ClientPaymentRepository clientPaymentRepository, FakeClientFactory fakeClientFactory,
            ClientPricingService pricingService) {
        this.clientRepository = clientRepository;
        this.personRepository = personRepository;
        this.cardRepository = cardRepository;
        this.clientRecurrentRepository = clientRecurrentRepository;
        this.clientPaymentRepository = clientPaymentRepository;
        this.fakeClientFactory = fakeClientFactory;
        this.pricingService = pricingService;
    }

    @Override
    public void run(String... args) {
        int recurrentsCreated = 0;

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

            // O preço do contrato acabado de recalcular é a base do valor recorrente - por isso
            // os recorrentes só entram depois deste ponto.
            recurrentsCreated += seedRecurrents(client);
        }
        log.info("Seeded {} clientes fake (clients+client_persons+client_recurrents+client_payments, "
                + "{} recorrentes)", seedCount, recurrentsCreated);
    }

    /** Gera a série de recorrentes (e respectivas parcelas) de um cliente. Devolve quantas criou. */
    private int seedRecurrents(Client client) {
        BigDecimal recurrentAmount = client.getPrice();
        if (recurrentAmount == null || recurrentAmount.signum() <= 0) {
            // Sem elementos pagantes não há valor de contrato - sem recorrentes a facturar.
            return 0;
        }

        Card card = cardRepository.findById(client.getCardId()).orElse(null);
        BigDecimal activationAmount = card != null ? card.getActivationPrice() : BigDecimal.ZERO.setScale(2);
        BigDecimal zero = BigDecimal.ZERO.setScale(2);

        String interval = fakeClientFactory.randomRecurrentInterval();
        List<OffsetDateTime> periods = buildPeriods(client, interval);

        int scenarioIndex = 0;
        for (int i = 0; i < periods.size(); i++) {
            boolean isFirst = i == 0;
            boolean isMostRecentOfSeveral = periods.size() > 1 && i == periods.size() - 1;

            BigDecimal activation = isFirst ? activationAmount : zero;
            ClientRecurrent recurrent = clientRecurrentRepository.save(fakeClientFactory.newClientRecurrent(
                    client.getId(), interval, recurrentAmount, activation, periods.get(i), isFirst));

            if (isMostRecentOfSeveral) {
                applyAwaitingScenario(client, recurrent);
            } else {
                applyPaymentScenario(client, recurrent, PAYMENT_SCENARIO_CYCLE[scenarioIndex++ % PAYMENT_SCENARIO_CYCLE.length]);
            }
            clientRecurrentRepository.save(recurrent);
        }
        return periods.size();
    }

    /** Datas de lançamento de client.startAt até hoje (ou até ao fim do contrato, se já passou). */
    private List<OffsetDateTime> buildPeriods(Client client, String interval) {
        OffsetDateTime now = OffsetDateTime.now();
        OffsetDateTime cutoff = client.getEndAt() != null && client.getEndAt().isBefore(now)
                ? client.getEndAt()
                : now;
        boolean monthly = RecurrentInterval.MONTHLY.getCode().equals(interval);

        // Sem tecto: um contrato mensal de 3 anos dá ~36 linhas, o próprio caso que a rota
        // dispensa de paginação (ver ClientsController).
        List<OffsetDateTime> periods = new ArrayList<>();
        OffsetDateTime periodStart = client.getStartAt();
        while (!periodStart.isAfter(cutoff)) {
            periods.add(periodStart);
            periodStart = monthly ? periodStart.plusMonths(1) : periodStart.plusYears(1);
        }
        if (periods.isEmpty()) {
            // O contrato começa depois de "agora" por arredondamento de datas - garante sempre
            // pelo menos um recorrente, a data de início do próprio contrato.
            periods.add(client.getStartAt());
        }
        return periods;
    }

    /** Recorrente já facturado: pago à primeira, falhado e recuperado, ou pago parcialmente. */
    private void applyPaymentScenario(Client client, ClientRecurrent recurrent, PaymentScenario scenario) {
        OffsetDateTime launchedAt = recurrent.getStartAt();
        BigDecimal total = recurrent.getTotal();

        BigDecimal paid;
        switch (scenario) {
            case PAID_FIRST_TRY -> {
                OffsetDateTime paidAt = launchedAt.plusDays(ThreadLocalRandom.current().nextInt(1, 8));
                clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                        client.getId(), recurrent.getId(), fakeClientFactory.randomPaymentMethod(),
                        total, PaymentStatus.PAID, PaymentError.NONE, launchedAt, paidAt));
                paid = total;
            }
            case FAILED_RECOVERED -> {
                clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                        client.getId(), recurrent.getId(), PaymentMethod.DD,
                        total, PaymentStatus.UNPAID, PaymentError.NO_FUNDS, launchedAt, null));
                OffsetDateTime recoveredAt = launchedAt.plusDays(ThreadLocalRandom.current().nextInt(5, 15));
                clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                        client.getId(), recurrent.getId(), fakeClientFactory.randomRecoveryPaymentMethod(),
                        total, PaymentStatus.PAID, PaymentError.NONE, recoveredAt, recoveredAt));
                paid = total;
            }
            case PARTIAL_PAID -> {
                clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                        client.getId(), recurrent.getId(), PaymentMethod.DD,
                        total, PaymentStatus.UNPAID, PaymentError.NO_FUNDS, launchedAt, null));
                BigDecimal partial = total.multiply(PARTIAL_PAYMENT_RATIO).setScale(2, RoundingMode.HALF_UP);
                OffsetDateTime paidAt = launchedAt.plusDays(ThreadLocalRandom.current().nextInt(5, 15));
                clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                        client.getId(), recurrent.getId(), fakeClientFactory.randomRecoveryPaymentMethod(),
                        partial, PaymentStatus.PAID, PaymentError.NONE, paidAt, paidAt));
                paid = partial;
            }
            default -> throw new IllegalStateException("Cenário de pagamento desconhecido: " + scenario);
        }

        recurrent.setPaid(paid);
        recurrent.setInvoiced(total);
        applyOccasionalCredit(recurrent);
    }

    /** Recorrente mais recente da série: lançado, sem tentativa de cobrança ainda. */
    private void applyAwaitingScenario(Client client, ClientRecurrent recurrent) {
        clientPaymentRepository.save(fakeClientFactory.newClientPayment(
                client.getId(), recurrent.getId(), PaymentMethod.DD, recurrent.getTotal(),
                PaymentStatus.AWAITING, PaymentError.NONE, recurrent.getStartAt(), null));
        recurrent.setPaid(BigDecimal.ZERO.setScale(2));
        recurrent.setInvoiced(BigDecimal.ZERO.setScale(2));
    }

    // Crédito quase sempre 0; 1 em cada ~10 recorrentes já facturados fica com um crédito
    // pequeno e positivo, só para a variante que o mostra ter o que desenhar.
    private void applyOccasionalCredit(ClientRecurrent recurrent) {
        if (ThreadLocalRandom.current().nextInt(10) == 0) {
            recurrent.setCredit(BigDecimal.valueOf(ThreadLocalRandom.current().nextInt(1, 15))
                    .setScale(2, RoundingMode.HALF_UP));
        }
    }
}
