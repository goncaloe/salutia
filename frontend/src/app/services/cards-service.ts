import { Injectable, computed, effect, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface CardPrice {
  minPersons: number;
  price: number;
}

export interface Card {
  id: number;
  name: string | null;
  code: string | null;
  activationPrice: number | null;
  status: number | null;
  prices: CardPrice[];
}

export interface CardUpdate {
  name: string | null;
  code: string | null;
  activationPrice: number | null;
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CARDS_API_URL = 'http://localhost:8080/api/cards';

@Injectable({ providedIn: 'root' })
export class CardsService {
  private readonly http = inject(HttpClient);

  private readonly cardsResource = httpResource<Card[]>(() => CARDS_API_URL, { defaultValue: [] });

  readonly cards = computed(() => this.cardsResource.value());
  readonly isLoading = this.cardsResource.isLoading;
  readonly error = this.cardsResource.error;

  constructor() {
    // O ecrã mostra uma mensagem simples; o detalhe técnico (estado HTTP, URL, corpo) fica aqui
    // para quem estiver a diagnosticar pela consola.
    effect(() => {
      const err = this.cardsResource.error();
      if (err) {
        console.error('Salutia: falha ao carregar os cartões', err);
      }
    });
  }

  updateCard(id: number, payload: CardUpdate): Observable<Card> {
    return this.http
      .put<Card>(`${CARDS_API_URL}/${id}`, payload)
      .pipe(tap((updated) => this.replaceCard(updated)));
  }

  updateCardPrices(id: number, prices: number[]): Observable<Card> {
    return this.http
      .put<Card>(`${CARDS_API_URL}/${id}/prices`, { prices })
      .pipe(tap((updated) => this.replaceCard(updated)));
  }

  private replaceCard(updated: Card): void {
    this.cardsResource.update((list) => list.map((c) => (c.id === updated.id ? updated : c)));
  }
}
