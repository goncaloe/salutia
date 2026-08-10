import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { Card, CardsService } from '../../services/cards-service';
import { DialogHeader } from '../../shared/ui/dialog-header';
import { Icon } from '../../shared/ui/icon';

export interface EditCardPricesDialogData {
  card: Card;
}

@Component({
  selector: 'app-edit-card-prices-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-card-prices-dialog.html',
  styleUrl: './edit-card-prices-dialog.scss',
})
export class EditCardPricesDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cardsService = inject(CardsService);
  private readonly dialogRef = inject(MatDialogRef<EditCardPricesDialog>);
  private readonly data = inject<EditCardPricesDialogData>(MAT_DIALOG_DATA);

  protected readonly name = this.data.card.name ?? '';
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  // Só preços: os escalões são a lista ordenada e min_persons vem da posição (índice + 1),
  // nunca entra no form. Controlos nullable — o utilizador pode limpar um number input.
  protected readonly form = this.fb.group({
    prices: this.fb.array(
      this.data.card.prices.map((p) => this.fb.control<number | null>(p.price)),
    ),
  });

  protected readonly prices = this.form.controls.prices;

  protected addTier(): void {
    const last = this.prices.controls[this.prices.length - 1]?.value ?? 0;
    this.prices.push(this.fb.control<number | null>(last));
  }

  // Remover só o último: apagar do meio deslocaria todos os preços seguintes para o
  // escalão errado (a coluna Pagantes é derivada do índice).
  protected removeLastTier(): void {
    if (this.prices.length > 1) {
      this.prices.removeAt(this.prices.length - 1);
    }
  }

  protected savePrices(): void {
    this.saveError.set(null);

    if (this.prices.controls.some((c) => c.value == null || c.value < 0)) {
      this.saveError.set('Todos os escalões precisam de um preço igual ou acima de 0.');
      return;
    }

    this.saving.set(true);

    this.cardsService
      .updateCardPrices(
        this.data.card.id,
        this.prices.controls.map((c) => c.value as number),
      )
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.dialogRef.close();
        },
        error: () => {
          this.saving.set(false);
          this.saveError.set('Não foi possível gravar as alterações.');
        },
      });
  }
}
