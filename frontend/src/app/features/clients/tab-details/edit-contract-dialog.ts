import { ChangeDetectionStrategy, Component, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmDialog, HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';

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

@Component({
	selector: 'app-edit-contract-dialog',
	host: { class: 'contents' },
	imports: [
		ReactiveFormsModule,
		HlmButtonImports,
		HlmCardImports,
		HlmCheckboxImports,
		HlmDialogImports,
		HlmFieldImports,
		HlmInputImports,
		HlmSelectImports,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './edit-contract-dialog.html',
})
export class EditContractDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);

	readonly client = input.required<ClientDetail>();

	protected readonly dialog = viewChild.required(HlmDialog);
	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly paymentIntervalOptions = PAYMENT_INTERVAL_OPTIONS;
	protected readonly statusOptions = CLIENT_STATUS_FILTER_OPTIONS.map((code) => ({
		value: code,
		label: CLIENT_STATUS_LABELS[code],
	}));

	protected readonly paymentIntervalItemToString = (value: string): string =>
		PAYMENT_INTERVAL_OPTIONS.find((option) => option.value === value)?.label ?? value;

	protected readonly statusItemToString = (value: number): string => CLIENT_STATUS_LABELS[value] ?? String(value);

	protected readonly form = this.fb.nonNullable.group({
		agentId: this.fb.control<number | null>(null),
		price: this.fb.control<number | null>(null),
		paymentInterval: this.fb.nonNullable.control('ME'),
		cardNumber: this.fb.nonNullable.control(''),
		cardSent: this.fb.nonNullable.control(false),
		startAt: this.fb.nonNullable.control(''),
		endAt: this.fb.nonNullable.control(''),
		autoRenew: this.fb.nonNullable.control(false),
		status: this.fb.nonNullable.control(1),
	});

	protected onOpen(): void {
		const c = this.client();
		this.saveError.set(null);
		this.form.reset({
			agentId: c.agentId,
			price: c.price,
			paymentInterval: c.paymentInterval ?? 'ME',
			cardNumber: c.cardNumber ?? '',
			cardSent: c.cardSent,
			startAt: toDateInputValue(c.startAt),
			endAt: toDateInputValue(c.endAt),
			autoRenew: c.autoRenew,
			status: c.status ?? 1,
		});
	}

	protected saveContract(): void {
		if (this.form.invalid) {
			return;
		}

		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService
			.updateContract(this.client().id, {
				agentId: value.agentId,
				price: value.price,
				paymentInterval: value.paymentInterval,
				cardNumber: value.cardNumber || null,
				cardSent: value.cardSent,
				startAt: toOffsetDateTime(value.startAt),
				endAt: toOffsetDateTime(value.endAt),
				autoRenew: value.autoRenew,
				status: value.status,
			})
			.subscribe({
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
