import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { ClientDetail, ClientsService } from '../../../services/clients-service';

export interface EditNotesDialogData {
	client: ClientDetail;
}

@Component({
	selector: 'app-edit-notes-dialog',
	imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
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

	protected readonly form = this.fb.nonNullable.group({
		notes: this.fb.nonNullable.control(this.data.client.notes ?? ''),
	});

	protected saveNotes(): void {
		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService.updateNotes(this.data.client.id, value.notes || null).subscribe({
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
