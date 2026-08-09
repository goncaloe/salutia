import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ClientDetail, ClientsService } from '../../../services/clients-service';
import { DialogHeader } from '../../../shared/ui/dialog-header';

export interface EditAddressDialogData {
  client: ClientDetail;
}

@Component({
  selector: 'app-edit-address-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-address-dialog.html',
  styleUrl: './edit-address-dialog.scss',
})
export class EditAddressDialog {
  private readonly fb = inject(FormBuilder);
  private readonly clientsService = inject(ClientsService);
  private readonly dialogRef = inject(MatDialogRef<EditAddressDialog>);
  private readonly data = inject<EditAddressDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    district: this.fb.nonNullable.control(this.data.client.district ?? ''),
    city: this.fb.nonNullable.control(this.data.client.city ?? ''),
    street: this.fb.nonNullable.control(this.data.client.street ?? ''),
    house: this.fb.nonNullable.control(this.data.client.house ?? ''),
    location: this.fb.nonNullable.control(this.data.client.location ?? ''),
    zipcode: this.fb.nonNullable.control(this.data.client.zipcode ?? ''),
  });

  protected saveAddress(): void {
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveError.set(null);

    this.clientsService.updateAddress(this.data.client.id, value).subscribe({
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
