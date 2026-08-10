package com.salutia.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.salutia.TestcontainersConfiguration;
import com.salutia.domain.Card;
import com.salutia.domain.CardPrice;
import com.salutia.domain.Client;
import com.salutia.domain.ClientPerson;
import com.salutia.dto.ClientCardUpdateDto;
import com.salutia.dto.ClientDetailDto;
import com.salutia.dto.PersonCreateDto;
import com.salutia.dto.PersonDto;
import com.salutia.repository.CardPriceRepository;
import com.salutia.repository.CardRepository;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.PersonRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

// Testa o cálculo do preço derivado (ClientPricingService) e os fluxos que o disparam
// (createPerson, updateCard) contra um Postgres real via Testcontainers.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@Import(TestcontainersConfiguration.class)
@Transactional
class ClientPricingTest {

    @Autowired
    private ClientPricingService pricingService;

    @Autowired
    private ClientService clientService;

    @Autowired
    private CardRepository cardRepository;

    @Autowired
    private CardPriceRepository cardPriceRepository;

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private PersonRepository personRepository;

    @Test
    void escolheEscalaoDeMaiorMinPersonsMenorOuIgualAoNumeroDePagantes() {
        Card card = insertCard("TS1");
        insertCardPrice(card.getId(), 1, new BigDecimal("10.000"));
        insertCardPrice(card.getId(), 3, new BigDecimal("8.000"));
        insertCardPrice(card.getId(), 5, new BigDecimal("6.000"));

        // 4 pagantes: o escalão aplicável é o de min_persons = 3, não o de 5
        BigDecimal price = pricingService.priceFor(card.getId(), 4);

        assertThat(price).isEqualByComparingTo("32.00");
    }

    @Test
    void arredondaTotalAHalfUpComEscalaoDeTresCasas() {
        Card card = insertCard("TS2");
        insertCardPrice(card.getId(), 1, new BigDecimal("9.333"));

        BigDecimal price = pricingService.priceFor(card.getId(), 3);

        assertThat(price).isEqualByComparingTo("28.00");
    }

    @Test
    void zeroPagantesResultaEmPrecoZero() {
        Card card = insertCard("TS3");
        insertCardPrice(card.getId(), 1, new BigDecimal("10.000"));

        BigDecimal price = pricingService.priceFor(card.getId(), 0);

        assertThat(price).isEqualByComparingTo("0.00");
    }

    @Test
    void pessoaNaoPaganteOuInativaNaoContaParaOPreco() {
        Card card = insertCard("TS4");
        insertCardPrice(card.getId(), 1, new BigDecimal("10.000"));
        Client client = insertClient(card.getId());

        insertPerson(client.getId(), card.getId(), false, true, (short) 1); // pagante ativo: conta
        insertPerson(client.getId(), card.getId(), false, false, (short) 1); // não pagante: não conta
        insertPerson(client.getId(), card.getId(), false, true, (short) 0); // pagante inativo: não conta

        pricingService.recalculate(client);

        assertThat(client.getTotalPersons()).isEqualTo((short) 3);
        assertThat(client.getTotalPaying()).isEqualTo((short) 1);
        assertThat(client.getPrice()).isEqualByComparingTo("10.00");
    }

    @Test
    void createPersonDeUmPagenteAtivoAtualizaPriceETotalPaying() {
        Card card = insertCard("TS5");
        insertCardPrice(card.getId(), 1, new BigDecimal("10.000"));
        Client client = insertClient(card.getId());

        PersonCreateDto dto = new PersonCreateDto();
        dto.setName("Novo Beneficiário");
        dto.setPaying(true);
        dto.setStatus((short) 1);

        ClientDetailDto detail = clientService.createPerson(client.getId(), dto);

        assertThat(detail.getTotalPaying()).isEqualTo((short) 1);
        assertThat(detail.getPrice()).isEqualByComparingTo("10.00");
    }

    @Test
    void updateCardReatribuiCardNumberATodasAsPessoasERecalculaOPreco() {
        Card cardA = insertCard("T6A");
        Card cardB = insertCard("T6B");
        insertCardPrice(cardA.getId(), 1, new BigDecimal("10.000"));
        insertCardPrice(cardB.getId(), 1, new BigDecimal("20.000"));

        Client client = insertClient(cardA.getId());
        insertPerson(client.getId(), cardA.getId(), true, true, (short) 1);
        insertPerson(client.getId(), cardA.getId(), false, true, (short) 1);

        ClientCardUpdateDto dto = new ClientCardUpdateDto();
        dto.setCardId(cardB.getId());

        ClientDetailDto detail = clientService.updateCard(client.getId(), dto);

        assertThat(detail.getCard().getId()).isEqualTo(cardB.getId());
        assertThat(detail.getPrice()).isEqualByComparingTo("40.00"); // 20.000 x 2 pagantes

        PersonDto main = detail.getPersons().stream().filter(PersonDto::isMain).findFirst().orElseThrow();
        PersonDto secondary = detail.getPersons().stream().filter(p -> !p.isMain()).findFirst().orElseThrow();

        assertThat(main.getCardNumber()).isNotNull();
        assertThat(secondary.getCardNumber()).isNotNull();
        // titular vem primeiro em findByClientIdOrderByMainDescIdAsc, fica com o número mais baixo
        assertThat(Long.parseLong(main.getCardNumber())).isLessThan(Long.parseLong(secondary.getCardNumber()));
    }

    private Card insertCard(String code) {
        Card card = new Card();
        card.setName("Cartão " + code);
        card.setCode(code);
        card.setActivationPrice(BigDecimal.ZERO.setScale(2));
        card.setStatus((short) 1);
        card.setNextCardNumber(1L);
        return cardRepository.save(card);
    }

    private void insertCardPrice(Long cardId, int minPersons, BigDecimal price) {
        CardPrice cardPrice = new CardPrice();
        cardPrice.setCardId(cardId);
        cardPrice.setMinPersons(minPersons);
        cardPrice.setPrice(price);
        cardPriceRepository.save(cardPrice);
    }

    private Client insertClient(Long cardId) {
        Client client = new Client();
        client.setCardId(cardId);
        client.setBankHolder("");
        client.setBankName("");
        client.setNib("");
        client.setZipcode("");
        client.setZipcode2("");
        client.setStreet("");
        client.setHouse("");
        client.setLocation("");
        client.setCity("");
        client.setDistrict("");
        client.setTotalPersons((short) 0);
        client.setTotalPaying((short) 0);
        client.setPrice(BigDecimal.ZERO.setScale(2));
        client.setCardSent(false);
        client.setAutoRenew(false);
        client.setNotes("");
        client.setCreatedAt(OffsetDateTime.now());
        client.setStatus((short) 1);
        return clientRepository.save(client);
    }

    private ClientPerson insertPerson(Long clientId, Long cardId, boolean main, boolean paying, short status) {
        ClientPerson person = new ClientPerson();
        person.setClientId(clientId);
        person.setMain(main);
        person.setName(main ? "Titular" : "Beneficiário");
        person.setEmail("");
        person.setCardId(cardId);
        person.setGender("");
        person.setIdentType((short) 0);
        person.setIdentNumber("");
        person.setNif("");
        person.setPhone("");
        person.setPaying(paying);
        person.setStatus(status);
        person.setCreatedAt(OffsetDateTime.now());
        return personRepository.save(person);
    }
}
