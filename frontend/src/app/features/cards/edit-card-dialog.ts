import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { Card, CardsService } from '../../services/cards-service';
import { DialogHeader } from '../../shared/ui/dialog-header';

export interface EditCardDialogData {
  card: Card;
}

@Component({
  selector: 'app-edit-card-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-card-dialog.html',
  styleUrl: './edit-card-dialog.scss',
})
export class EditCardDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cardsService = inject(CardsService);
  private readonly dialogRef = inject(MatDialogRef<EditCardDialog>);
  private readonly data = inject<EditCardDialogData>(MAT_DIALOG_DATA);

  protected readonly code = this.data.card.code ?? '';
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: this.fb.nonNullable.control(this.data.card.name ?? '', {
      validators: [Validators.required],
    }),
    code: this.fb.nonNullable.control(this.data.card.code ?? '', {
      validators: [Validators.required, Validators.maxLength(3)],
    }),
    activationPrice: this.fb.nonNullable.control(this.data.card.activationPrice ?? 0, {
      validators: [Validators.min(0)],
    }),
  });

  protected onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const upper = input.value.toUpperCase();
    if (upper !== input.value) {
      this.form.controls.code.setValue(upper);
    }
  }

  protected saveCard(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveError.set(null);

    this.cardsService
      .updateCard(this.data.card.id, {
        name: value.name,
        code: value.code,
        activationPrice: value.activationPrice,
      })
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
