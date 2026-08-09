import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ClientDetail, ClientsService } from '../../../services/clients-service';
import { DialogHeader } from '../../../shared/ui/dialog-header';

export interface EditNotesDialogData {
  client: ClientDetail;
}

@Component({
  selector: 'app-edit-notes-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-notes-dialog.html',
  styleUrl: './edit-notes-dialog.scss',
})
export class EditNotesDialog {
  private readonly fb = inject(FormBuilder);
  private readonly clientsService = inject(ClientsService);
  private readonly dialogRef = inject(MatDialogRef<EditNotesDialog>);
  private readonly data = inject<EditNotesDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly hasNotes = signal(!!this.data.client.notes);

  protected readonly form = this.fb.nonNullable.group({
    notes: this.fb.nonNullable.control(this.data.client.notes ?? ''),
  });

  protected saveNotes(): void {
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveError.set(null);

    this.clientsService.updateNotes(this.data.client.id, value.notes).subscribe({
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
