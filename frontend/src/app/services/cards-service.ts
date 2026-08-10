import { Injectable, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';

export interface Card {
  id: number;
  name: string | null;
  code: string | null;
  activationPrice: number | null;
  status: number | null;
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CARDS_API_URL = 'http://localhost:8080/api/cards';

@Injectable({ providedIn: 'root' })
export class CardsService {
  private readonly cardsResource = httpResource<Card[]>(() => CARDS_API_URL, { defaultValue: [] });

  readonly cards = computed(() => this.cardsResource.value());
  readonly isLoading = this.cardsResource.isLoading;
  readonly error = this.cardsResource.error;
}
