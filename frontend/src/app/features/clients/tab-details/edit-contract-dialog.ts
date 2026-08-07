import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { ClientDetail, ClientsService } from '../../../services/clients-service';
import { CLIENT_STATUS_FILTER_OPTIONS, CLIENT_STATUS_LABELS } from '../../../shared/client-status';

const PAYMENT_INTERVAL_OPTIONS: { value: string; label: string }[] = [
	{ value: 'ME', label: 'Mensal' },
	{ value: 'TR', label: 'Trimestral' },
	{ value: 'SE', label: 'Semestral' },
	{ value: 'AN', label: 'Anual' },
];

function toDateInputValue(iso: string | null): string {
	return iso ? iso.slice(0, 10) : '';
}

function toOffsetDateTime(dateOnly: string): string | null {
	return dateOnly ? `${dateOnly}T00:00:00Z` : null;
}

export interface EditContractDialogData {
	client: ClientDetail;
}

@Component({
	selector: 'app-edit-contract-dialog',
	imports: [
		ReactiveFormsModule,
		MatButtonModule,
		MatCheckboxModule,
		MatDialogModule,
		MatFormFieldModule,
		MatInputModule,
		MatSelectModule,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './edit-contract-dialog.html',
	styleUrl: './edit-contract-dialog.scss',
})
export class EditContractDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);
	private readonly dialogRef = inject(MatDialogRef<EditContractDialog>);
	private readonly data = inject<EditContractDialogData>(MAT_DIALOG_DATA);

	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly paymentIntervalOptions = PAYMENT_INTERVAL_OPTIONS;
	protected readonly statusOptions = CLIENT_STATUS_FILTER_OPTIONS.map((code) => ({
		value: code,
		label: CLIENT_STATUS_LABELS[code],
	}));

	protected readonly form = this.fb.nonNullable.group({
		agentId: this.fb.control<number | null>(this.data.client.agentId),
		price: this.fb.control<number | null>(this.data.client.price),
		paymentInterval: this.fb.nonNullable.control(this.data.client.paymentInterval ?? 'ME'),
		cardSent: this.fb.nonNullable.control(this.data.client.cardSent),
		startAt: this.fb.nonNullable.control(toDateInputValue(this.data.client.startAt)),
		endAt: this.fb.nonNullable.control(toDateInputValue(this.data.client.endAt)),
		autoRenew: this.fb.nonNullable.control(this.data.client.autoRenew),
		status: this.fb.nonNullable.control(this.data.client.status ?? 1),
	});

	protected saveContract(): void {
		if (this.form.invalid) {
			return;
		}

		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService
			.updateContract(this.data.client.id, {
				agentId: value.agentId,
				price: value.price,
				paymentInterval: value.paymentInterval,
				cardSent: value.cardSent,
				startAt: toOffsetDateTime(value.startAt),
				endAt: toOffsetDateTime(value.endAt),
				autoRenew: value.autoRenew,
				status: value.status,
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
