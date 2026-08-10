import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { Card, CardsService } from '../../services/cards-service';
import { Icon } from '../../shared/ui/icon';
import { Skeleton } from '../../shared/ui/skeleton';
import { EditCardDialog } from './edit-card-dialog';
import { EditCardPricesDialog } from './edit-card-prices-dialog';

export interface CardTierRow {
  count: number;
  price: number;
  more: boolean;
}

export interface CardTile {
  card: Card;
  color: string;
  basePrice: number | null;
  tiers: CardTierRow[];
  extraTiers: number;
}

@Component({
  selector: 'app-cards-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, Icon, Skeleton],
  templateUrl: './cards-page.html',
  styleUrl: './cards-page.scss',
})
export class CardsPage {
  private readonly cardsService = inject(CardsService);
  private readonly matDialog = inject(MatDialog);

  protected readonly cards = this.cardsService.cards;
  protected readonly isLoading = this.cardsService.isLoading;
  protected readonly error = this.cardsService.error;

  protected readonly tiles = computed<CardTile[]>(() =>
    this.cards().map((card, index) => {
      const prices = card.prices ?? [];
      // até 4 linhas na lista compacta: primeiros 3 escalões com preço; se houver mais de 4,
      // o resto entra numa linha "+N escalões" para o EMP (10) não esticar a grelha.
      const rows = prices.length > 4 ? prices.slice(0, 3) : prices;
      return {
        card,
        color: `cardcard__c${index % 5}`,
        basePrice: prices.length > 0 ? prices[0].price : null,
        tiers: rows.map((p, i) => ({
          count: p.minPersons,
          price: p.price,
          more: prices.length <= 4 && i === rows.length - 1,
        })),
        extraTiers: prices.length > 4 ? prices.length - 3 : 0,
      };
    }),
  );

  protected openEdit(card: Card): void {
    this.matDialog.open(EditCardDialog, {
      data: { card },
      width: '480px',
      maxWidth: '90vw',
    });
  }

  protected openPrices(card: Card): void {
    this.matDialog.open(EditCardPricesDialog, {
      data: { card },
      width: '560px',
      maxWidth: '90vw',
    });
  }
}
