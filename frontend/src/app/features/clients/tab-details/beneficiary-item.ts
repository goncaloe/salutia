import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import { ClientPerson } from '../../../services/clients-service';
import { GenderLabelPipe } from '../../../shared/gender-label';
import { Avatar, AvatarTone } from '../../../shared/ui/avatar';
import { StatusChip } from '../../../shared/ui/status-chip';
import { EditBeneficiaryDialog } from './edit-beneficiary-dialog';

export interface Beneficiary {
	id: number;
	name: string;
	relationship: string;
	cardNumber: string;
	initials: string;
	avatarTone: AvatarTone;
	gender: string | null;
	birthDate: string | null;
	email: string | null;
	phone: string;
	idCard: string;
	nif: string;
	street: string | null;
	house: string | null;
	zipcode: string | null;
	city: string | null;
	active: boolean;
}

@Component({
	selector: 'app-beneficiary-item',
	imports: [Avatar, StatusChip, MatButtonModule, MatIconModule, DatePipe, GenderLabelPipe],
	host: { class: 'block' },
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './beneficiary-item.html',
	styleUrl: './beneficiary-item.scss',
})
export class BeneficiaryItem {
	private readonly matDialog = inject(MatDialog);

	readonly beneficiary = input.required<Beneficiary>();
	readonly person = input.required<ClientPerson>();
	readonly clientId = input.required<number>();

	protected openEdit(): void {
		this.matDialog.open(EditBeneficiaryDialog, {
			data: { clientId: this.clientId(), person: this.person() },
			width: '700px',
			maxWidth: '90vw',
		});
	}
}
