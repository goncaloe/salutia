import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { CardsService } from '../../../services/cards-service';
import { ClientDetail, ClientsService } from '../../../services/clients-service';
import { DialogHeader } from '../../../shared/ui/dialog-header';

export interface ChangeCardDialogData {
  client: ClientDetail;
}

@Component({
  selector: 'app-change-card-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-card-dialog.html',
  styleUrl: './change-card-dialog.scss',
})
export class ChangeCardDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cardsService = inject(CardsService);
  private readonly clientsService = inject(ClientsService);
  private readonly dialogRef = inject(MatDialogRef<ChangeCardDialog>);
  private readonly data = inject<ChangeCardDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  // Cartões ativos, mais o cartão atual do cliente mesmo que já esteja inativo — para não o
  // fazer desaparecer da lista quando o cliente já tem um cartão descontinuado.
  protected readonly cardOptions = computed(() => {
    const currentCardId = this.data.client.card?.id ?? null;
    return this.cardsService
      .cards()
      .filter((card) => card.status === 1 || card.id === currentCardId);
  });

  protected readonly form = this.fb.nonNullable.group({
    cardId: this.fb.nonNullable.control<number>(this.data.client.card?.id ?? 0),
  });

  protected saveCard(): void {
    if (this.form.invalid) {
      return;
    }

    const { cardId } = this.form.getRawValue();
    this.saving.set(true);
    this.saveError.set(null);

    this.clientsService.updateCard(this.data.client.id, cardId).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogRef.close();
      },
      error: () => {
        this.saving.set(false);
        this.saveError.set('Não foi possível mudar o cartão.');
      },
    });
  }
}
