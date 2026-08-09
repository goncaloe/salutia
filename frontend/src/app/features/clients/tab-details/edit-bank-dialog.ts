import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ClientDetail, ClientsService } from '../../../services/clients-service';
import { DialogHeader } from '../../../shared/ui/dialog-header';

export interface EditBankDialogData {
  client: ClientDetail;
}

@Component({
  selector: 'app-edit-bank-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-bank-dialog.html',
  styleUrl: './edit-bank-dialog.scss',
})
export class EditBankDialog {
  private readonly fb = inject(FormBuilder);
  private readonly clientsService = inject(ClientsService);
  private readonly dialogRef = inject(MatDialogRef<EditBankDialog>);
  private readonly data = inject<EditBankDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    bankHolder: this.fb.nonNullable.control(this.data.client.bankHolder ?? ''),
    bankName: this.fb.nonNullable.control(this.data.client.bankName ?? ''),
    nib: this.fb.nonNullable.control(this.data.client.nib ?? ''),
  });

  protected saveBank(): void {
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveError.set(null);

    this.clientsService.updateBank(this.data.client.id, value).subscribe({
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
