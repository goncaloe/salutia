package com.salutia.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.salutia.domain.Card;
import com.salutia.dto.CardDto;
import com.salutia.repository.CardRepository;

@Service
public class CardServiceImpl implements CardService {

    private final CardRepository cardRepository;

    public CardServiceImpl(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    @Override
    public List<CardDto> getCards() {
        return cardRepository.findAllByOrderByNameAsc().stream().map(this::toCardDto).toList();
    }

    private CardDto toCardDto(Card card) {
        return new CardDto(
                card.getId(),
                card.getName(),
                card.getCode(),
                card.getActivationPrice(),
                card.getStatus());
    }
}
