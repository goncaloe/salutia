package com.salutia.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.salutia.dto.CardDto;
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
}
