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
import com.salutia.domain.ClientPayment;
import com.salutia.domain.ClientPerson;
import com.salutia.domain.ClientRecurrent;
import com.salutia.enums.ClientStatus;
import com.salutia.enums.PaymentError;
import com.salutia.enums.PaymentMethod;
import com.salutia.enums.PaymentStatus;
import com.salutia.enums.RecurrentInterval;
import com.salutia.repository.CardNumberRepository;

import net.datafaker.Faker;

@Component
public class FakeClientFactory {

    private static final String[] EMAIL_DOMAINS = {"gmail.com", "hotmail.com", "outlook.pt", "sapo.pt"};
    private static final char[] MOBILE_SECOND_DIGITS = {'1', '2', '3', '6'};
    private static final PaymentMethod[] ALL_PAYMENT_METHODS =
            {PaymentMethod.DD, PaymentMethod.MB, PaymentMethod.MBWAY, PaymentMethod.TPA};
    // Recuperação de uma falha nunca repete o DD que falhou - o cliente muda de canal.
    private static final PaymentMethod[] RECOVERY_PAYMENT_METHODS =
            {PaymentMethod.MB, PaymentMethod.MBWAY, PaymentMethod.TPA};

    private final Faker faker = new Faker(Locale.of("pt", "PT"));
    private final AtomicLong usernameSequence = new AtomicLong(System.currentTimeMillis() % 1_000_000);
    private final CardNumberRepository cardNumberRepository;

    public FakeClientFactory(CardNumberRepository cardNumberRepository) {
        this.cardNumberRepository = cardNumberRepository;
    }

    public Client newClient(OffsetDateTime createdAt, String bankHolder) {
        String city = faker.address().city();

        Client client = new Client();
        client.setStartAt(createdAt);
        client.setBankHolder(bankHolder);
        client.setBankName("Caixa Geral de Depósitos");
        client.setNib(randomNib());
        client.setZipcode(randomZipcode());
        client.setZipcode2(truncate(faker.address().city(), 32));
        client.setStreet(faker.address().streetName());
        client.setHouse(String.valueOf(ThreadLocalRandom.current().nextInt(1, 250)));
        client.setLocation(city);
        client.setCity(city);
        client.setDistrict(faker.address().state());
        // totalPersons/totalPaying/price arrancam a 0: são derivados e o SeedRunner recalcula-os
        // depois de criar os beneficiários. Têm de ir com um valor não nulo aqui porque as colunas
        // são NOT NULL sem default ao nível do JPA (o DEFAULT do schema só se aplica quando a
        // coluna é omitida do INSERT, não quando o Hibernate envia NULL explícito).
        client.setTotalPersons((short) 0);
        client.setTotalPaying((short) 0);
        client.setPrice(BigDecimal.ZERO.setScale(2));
        client.setCardId((long) (ThreadLocalRandom.current().nextInt(8) + 1));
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

    public ClientPerson newClientPerson(Long clientId, Long cardId, boolean main, OffsetDateTime createdAt) {
        String firstName = faker.name().firstName();
        String lastName = faker.name().lastName();
        String username = slugify(firstName) + "." + slugify(lastName) + usernameSequence.incrementAndGet();

        ClientPerson person = new ClientPerson();
        person.setClientId(clientId);
        person.setMain(main);
        person.setCreatedAt(createdAt);
        person.setName(firstName + " " + lastName);
        person.setEmail(username + "@" + pick(EMAIL_DOMAINS));
        if (cardId != null) {
            person.setCardId(cardId);
            person.setCardNumber(cardNumberRepository.assignNextCardNumber(cardId));
        }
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

    /** M ou A, 50/50 - o único par suportado hoje (ver RecurrentInterval). */
    public String randomRecurrentInterval() {
        return ThreadLocalRandom.current().nextBoolean()
                ? RecurrentInterval.MONTHLY.getCode()
                : RecurrentInterval.ANNUAL.getCode();
    }

    public PaymentMethod randomPaymentMethod() {
        return pick(ALL_PAYMENT_METHODS);
    }

    public PaymentMethod randomRecoveryPaymentMethod() {
        return pick(RECOVERY_PAYMENT_METHODS);
    }

    public ClientRecurrent newClientRecurrent(Long clientId, String interval, BigDecimal recurrentAmount,
            BigDecimal activationAmount, OffsetDateTime startAt, boolean first) {
        BigDecimal zero = BigDecimal.ZERO.setScale(2);

        ClientRecurrent recurrent = new ClientRecurrent();
        recurrent.setClientId(clientId);
        recurrent.setInterval(interval);
        recurrent.setRecurrent(recurrentAmount);
        recurrent.setActivation(activationAmount);
        recurrent.setTotal(recurrentAmount.add(activationAmount));
        recurrent.setPaid(zero);
        recurrent.setInvoiced(zero);
        recurrent.setCredit(zero);
        recurrent.setStartAt(startAt);
        recurrent.setFirst(first);
        return recurrent;
    }

    public ClientPayment newClientPayment(Long clientId, Long recurrentId, PaymentMethod method,
            BigDecimal amount, PaymentStatus status, PaymentError error, OffsetDateTime createdAt,
            OffsetDateTime paidAt) {
        ClientPayment payment = new ClientPayment();
        payment.setClientId(clientId);
        payment.setRecurrentId(recurrentId);
        payment.setMethod(method.getCode());
        payment.setAmount(amount);
        payment.setCreatedAt(createdAt);
        payment.setPaidAt(paidAt);
        payment.setError(error.getCode());
        payment.setStatus(status.getCode());
        return payment;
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

    private <T> T pick(T[] values) {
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
