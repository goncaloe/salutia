import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { ClientsService } from '../../../services/clients-service';

const GENDER_OPTIONS: { value: string; label: string }[] = [
	{ value: '', label: 'Não especificado' },
	{ value: 'M', label: 'Masculino' },
	{ value: 'F', label: 'Feminino' },
];

export interface AddBeneficiaryDialogData {
	clientId: number;
}

@Component({
	selector: 'app-add-beneficiary-dialog',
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
	templateUrl: './add-beneficiary-dialog.html',
	styleUrl: './beneficiary-dialog.scss',
})
export class AddBeneficiaryDialog {
	private readonly fb = inject(FormBuilder);
	private readonly clientsService = inject(ClientsService);
	private readonly dialogRef = inject(MatDialogRef<AddBeneficiaryDialog>);
	private readonly data = inject<AddBeneficiaryDialogData>(MAT_DIALOG_DATA);

	protected readonly saving = signal(false);
	protected readonly saveError = signal<string | null>(null);

	protected readonly genderOptions = GENDER_OPTIONS;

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
		paying: this.fb.nonNullable.control(true),
		active: this.fb.nonNullable.control(true),
	});

	protected saveBeneficiary(): void {
		if (this.form.invalid) {
			return;
		}

		const value = this.form.getRawValue();
		this.saving.set(true);
		this.saveError.set(null);

		this.clientsService
			.createPerson(this.data.clientId, {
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
				paying: value.paying,
				status: value.active ? 1 : 0,
			})
			.subscribe({
				next: () => {
					this.saving.set(false);
					this.dialogRef.close();
				},
				error: () => {
					this.saving.set(false);
					this.saveError.set('Não foi possível adicionar o beneficiário.');
				},
			});
	}
}
