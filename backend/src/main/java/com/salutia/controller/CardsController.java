package com.salutia.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.salutia.dto.CardDto;
import com.salutia.dto.CardPricesDto;
import com.salutia.dto.CardUpdateDto;
import com.salutia.service.CardService;

@RestController
@RequestMapping("/api/cards")
public class CardsController {

    private final CardService cardService;

    public CardsController(CardService cardService) {
        this.cardService = cardService;
    }

    @GetMapping
    public List<CardDto> getCards() {
        return cardService.getCards();
    }

    @PutMapping("/{id}")
    public CardDto updateCard(@PathVariable Long id, @RequestBody CardUpdateDto dto) {
        return cardService.updateCard(id, dto);
    }

    @PutMapping("/{id}/prices")
    public CardDto updateCardPrices(@PathVariable Long id, @RequestBody CardPricesDto dto) {
        return cardService.updateCardPrices(id, dto);
    }
}