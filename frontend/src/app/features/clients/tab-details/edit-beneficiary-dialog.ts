import { ChangeDetectionStrategy, Component, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmDialog, HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';

import { ClientPerson, ClientsService } from '../../../services/clients-service';

const GENDER_OPTIONS: { value: string; label: string }[] = [
	{ value: '', label: 'Não especificado' },
	{ value: 'M', label: 'Masculino' },
	{ value: 'F', label: 'Feminino' },
];

function toDateInputValue(iso: string | null): string {
	return iso ? iso.slice(0, 10) : '';
}

@Component({
	selector: 'app-edit-beneficiary-dialog',
	host: { class: 'contents' },
	imports: [
		ReactiveFormsModule,
		HlmButtonImports,
		HlmCheckboxImports,
		HlmDialogImports,
		HlmFieldImports,
		HlmInputImports,
		HlmSelectImports,
		NgIcon,
	],
	providers: [provideIcons({ lucidePencil })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './edit-beneficiary-dialog.html',
})
export class EditBeneficiaryDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);

	readonly clientId = input.required<number>();
	readonly person = input.required<ClientPerson>();

	protected readonly dialog = viewChild.required(HlmDialog);
	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly genderOptions = GENDER_OPTIONS;
	protected readonly genderItemToString = (value: string): string =>
		GENDER_OPTIONS.find((option) => option.value === value)?.label ?? value;

	protected readonly form = this.fb.nonNullable.group({
		name: this.fb.control<string | null>(null),
		email: this.fb.control<string | null>(null),
		cardNumber: this.fb.control<string | null>(null),
		gender: this.fb.nonNullable.control(''),
		birthDate: this.fb.nonNullable.control(''),
		identType: this.fb.control<number | null>(null),
		identNumber: this.fb.control<string | null>(null),
		nif: this.fb.control<string | null>(null),
		phone: this.fb.control<string | null>(null),
		zipcode: this.fb.control<string | null>(null),
		zipcode2: this.fb.control<string | null>(null),
		street: this.fb.control<string | null>(null),
		house: this.fb.control<string | null>(null),
		location: this.fb.control<string | null>(null),
		city: this.fb.control<string | null>(null),
		district: this.fb.control<string | null>(null),
		active: this.fb.nonNullable.control(true),
	});

	protected onOpen(): void {
		const p = this.person();
		this.saveError.set(null);
		this.form.reset({
			name: p.name,
			email: p.email,
			cardNumber: p.cardNumber,
			gender: p.gender ?? '',
			birthDate: toDateInputValue(p.birthDate),
			identType: p.identType,
			identNumber: p.identNumber,
			nif: p.nif,
			phone: p.phone,
			zipcode: p.zipcode,
			zipcode2: p.zipcode2,
			street: p.street,
			house: p.house,
			location: p.location,
			city: p.city,
			district: p.district,
			active: p.status === 1,
		});
	}

	protected saveBeneficiary(): void {
		if (this.form.invalid) {
			return;
		}

		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService
			.updatePerson(this.clientId(), this.person().id, {
				name: value.name,
				email: value.email,
				cardNumber: value.cardNumber,
				gender: value.gender || null,
				birthDate: value.birthDate || null,
				identType: value.identType,
				identNumber: value.identNumber,
				nif: value.nif,
				phone: value.phone,
				zipcode: value.zipcode,
				zipcode2: value.zipcode2,
				street: value.street,
				house: value.house,
				location: value.location,
				city: value.city,
				district: value.district,
				status: value.active ? 1 : 0,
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
