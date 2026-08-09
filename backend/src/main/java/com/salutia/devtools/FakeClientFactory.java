package com.salutia.devtools;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.stereotype.Component;

import com.salutia.domain.Client;
import com.salutia.domain.ClientPerson;
import com.salutia.enums.ClientStatus;

import net.datafaker.Faker;

@Component
public class FakeClientFactory {

    private static final String[] EMAIL_DOMAINS = {"gmail.com", "hotmail.com", "outlook.pt", "sapo.pt"};
    private static final String[] PAYMENT_INTERVALS = {"ME", "TR", "SE", "AN"};
    private static final char[] MOBILE_SECOND_DIGITS = {'1', '2', '3', '6'};
    private static final String[] JOBS = {
            "Professor", "Enfermeiro(a)", "Engenheiro(a)", "Advogado(a)", "Motorista",
            "Cozinheiro(a)", "Eletricista", "Comerciante", "Contabilista", "Empresario(a)",
            "Canalizador", "Pedreiro", "Cabeleireiro(a)", "Funcionario Publico",
            "Estudante", "Reformado(a)", "Desempregado(a)",
    };

    private final Faker faker = new Faker(Locale.of("pt", "PT"));
    private final AtomicLong usernameSequence = new AtomicLong(System.currentTimeMillis() % 1_000_000);

    public Client newClient(OffsetDateTime createdAt, String bankHolder) {
        String city = faker.address().city();

        Client client = new Client();
        client.setStartAt(createdAt);
        client.setBankHolder(bankHolder);
        client.setBankName("Caixa Geral de Depósitos");
        client.setBankBranch("Lisboa");
        client.setNib(randomNib());
        client.setZipcode(randomZipcode());
        client.setZipcode2(truncate(faker.address().city(), 32));
        client.setStreet(faker.address().streetName());
        client.setHouse(String.valueOf(ThreadLocalRandom.current().nextInt(1, 250)));
        client.setLocation(city);
        client.setCity(city);
        client.setDistrict(faker.address().state());
        client.setCivilStatus((short) (ThreadLocalRandom.current().nextInt(5) + 1));
        client.setJob(pick(JOBS));
        client.setPaymentInterval(pick(PAYMENT_INTERVALS));
        client.setTotalClients((short) 1);
        client.setTotalPaying((short) 1);
        client.setPrice(randomPrice());
        client.setCardId((long) (ThreadLocalRandom.current().nextInt(8) + 1));
        client.setHasCard(chance(0.90));
        client.setCardSent(chance(0.80));
        client.setAutoRenew(ThreadLocalRandom.current().nextBoolean());
        client.setNotes("");
        client.setCreatedAt(createdAt);
        client.setEndAt(createdAt.plusYears(ThreadLocalRandom.current().nextInt(1, 4)));
        client.setStatus(chance(0.60) ?
            ClientStatus.ACTIVE.getCode() :
            chance(0.50) ? ClientStatus.PENDING.getCode() : ClientStatus.CANCELED.getCode());
        return client;
    }

    public ClientPerson newClientPerson(Long clientId, boolean main, OffsetDateTime createdAt) {
        String firstName = faker.name().firstName();
        String lastName = faker.name().lastName();
        String username = slugify(firstName) + "." + slugify(lastName) + usernameSequence.incrementAndGet();

        ClientPerson person = new ClientPerson();
        person.setClientId(clientId);
        person.setMain(main);
        person.setCreatedAt(createdAt);
        person.setName(firstName + " " + lastName);
        person.setEmail(username + "@" + pick(EMAIL_DOMAINS));
        person.setCardNumber(chance(0.90) ? randomCardNumber() : null);
        person.setGender(ThreadLocalRandom.current().nextBoolean() ? "M" : "F");
        person.setBirthDate(randomBirthDate());
        person.setIdentType((short) (ThreadLocalRandom.current().nextInt(3) + 1));
        person.setIdentNumber(faker.number().digits(9));
        person.setNif(faker.idNumber().valid());
        person.setPhone(randomMobilePhone());
        person.setPaying(main || chance(0.85));
        person.setStatus(chance(0.90) ? (short) 1 : (short) 0);
        return person;
    }

    public String randomPersonName() {
        return faker.name().firstName() + " " + faker.name().lastName();
    }

    public OffsetDateTime randomTimestampWithinLastYears(int years) {
        long now = OffsetDateTime.now().toEpochSecond();
        long from = OffsetDateTime.now().minusYears(years).toEpochSecond();
        long randomEpoch = ThreadLocalRandom.current().nextLong(from, now);
        return OffsetDateTime.ofInstant(Instant.ofEpochSecond(randomEpoch), ZoneOffset.UTC);
    }

    private LocalDate randomBirthDate() {
        int age = ThreadLocalRandom.current().nextInt(1, 91);
        return LocalDate.now().minusYears(age).minusDays(ThreadLocalRandom.current().nextInt(365));
    }

    private String randomZipcode() {
        int prefix = ThreadLocalRandom.current().nextInt(1000, 10000);
        int suffix = ThreadLocalRandom.current().nextInt(0, 1000);
        return "%04d-%03d".formatted(prefix, suffix);
    }

    private String randomNib() {
        // IBAN válido (checksum real) gerado pelo datafaker para PT; NIB = os 21 dígitos
        // depois do prefixo "PT" + 2 dígitos de checksum do IBAN.
        return faker.finance().iban("PT").substring(4);
    }

    private Long randomCardNumber() {
        return ThreadLocalRandom.current().nextLong(1_000_000_000L, 9_999_999_999L);
    }

    private boolean chance(double probabilityTrue) {
        return ThreadLocalRandom.current().nextDouble() < probabilityTrue;
    }

    private String truncate(String value, int maxLength) {
        return value.length() > maxLength ? value.substring(0, maxLength) : value;
    }

    private String randomMobilePhone() {
        char second = MOBILE_SECOND_DIGITS[ThreadLocalRandom.current().nextInt(MOBILE_SECOND_DIGITS.length)];
        return "9" + second + faker.number().digits(7);
    }

    private BigDecimal randomPrice() {
        double value = ThreadLocalRandom.current().nextDouble(15.0, 120.0);
        return BigDecimal.valueOf(Math.round(value * 100) / 100.0);
    }

    private String pick(String[] values) {
        return values[ThreadLocalRandom.current().nextInt(values.length)];
    }

    private String slugify(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^a-zA-Z]", "")
                .toLowerCase(Locale.ROOT);
        return normalized.isEmpty() ? "user" : normalized;
    }
}
