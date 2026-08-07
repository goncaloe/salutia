import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { ClientPerson, ClientsService } from '../../../services/clients-service';

const GENDER_OPTIONS: { value: string; label: string }[] = [
	{ value: '', label: 'Não especificado' },
	{ value: 'M', label: 'Masculino' },
	{ value: 'F', label: 'Feminino' },
];

function toDateInputValue(iso: string | null): string {
	return iso ? iso.slice(0, 10) : '';
}

export interface EditBeneficiaryDialogData {
	clientId: number;
	person: ClientPerson;
}

@Component({
	selector: 'app-edit-beneficiary-dialog',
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
	templateUrl: './edit-beneficiary-dialog.html',
	styleUrl: './beneficiary-dialog.scss',
})
export class EditBeneficiaryDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);
	private readonly dialogRef = inject(MatDialogRef<EditBeneficiaryDialog>);
	private readonly data = inject<EditBeneficiaryDialogData>(MAT_DIALOG_DATA);

	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly genderOptions = GENDER_OPTIONS;

	protected readonly form = this.fb.nonNullable.group({
		name: this.fb.control<string | null>(this.data.person.name),
		email: this.fb.control<string | null>(this.data.person.email),
		cardNumber: this.fb.control<string | null>(this.data.person.cardNumber),
		gender: this.fb.nonNullable.control(this.data.person.gender ?? ''),
		birthDate: this.fb.nonNullable.control(toDateInputValue(this.data.person.birthDate)),
		identType: this.fb.control<number | null>(this.data.person.identType),
		identNumber: this.fb.control<string | null>(this.data.person.identNumber),
		nif: this.fb.control<string | null>(this.data.person.nif),
		phone: this.fb.control<string | null>(this.data.person.phone),
		zipcode: this.fb.control<string | null>(this.data.person.zipcode),
		zipcode2: this.fb.control<string | null>(this.data.person.zipcode2),
		street: this.fb.control<string | null>(this.data.person.street),
		house: this.fb.control<string | null>(this.data.person.house),
		location: this.fb.control<string | null>(this.data.person.location),
		city: this.fb.control<string | null>(this.data.person.city),
		district: this.fb.control<string | null>(this.data.person.district),
		active: this.fb.nonNullable.control(this.data.person.status === 1),
	});

	protected saveBeneficiary(): void {
		if (this.form.invalid) {
			return;
		}

		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService
			.updatePerson(this.data.clientId, this.data.person.id, {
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
					this.dialogRef.close();
				},
				error: () => {
					this.saving.set(false);
					this.saveError.set('Não foi possível gravar as alterações.');
				},
			});
	}
}
