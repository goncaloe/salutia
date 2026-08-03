import { ChangeDetectionStrategy, Component, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialog, HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

import { ClientDetail, ClientsService } from '../../../services/clients-service';

@Component({
	selector: 'app-edit-notes-dialog',
	host: { class: 'contents' },
	imports: [ReactiveFormsModule, HlmButtonImports, HlmDialogImports, HlmFieldImports, HlmTextareaImports],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './edit-notes-dialog.html',
})
export class EditNotesDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);

	readonly client = input.required<ClientDetail>();

	protected readonly dialog = viewChild.required(HlmDialog);
	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly form = this.fb.nonNullable.group({
		notes: this.fb.nonNullable.control(''),
	});

	protected onOpen(): void {
		this.saveError.set(null);
		this.form.reset({ notes: this.client().notes ?? '' });
	}

	protected saveNotes(): void {
		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService.updateNotes(this.client().id, value.notes || null).subscribe({
			next: () => {
				this.saving.set(false);
				this.dialog().close();
			},
			error: () => {
				this.saving.set(false);
				this.saveError.set('Não foi possível gravar as alterações.');
			},
		});
	}
}
