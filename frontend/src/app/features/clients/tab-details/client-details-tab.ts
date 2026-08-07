import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import { ClientDetail, ClientPerson, ClientsService } from '../../../services/clients-service';
import { ClientStatusBadgeVariantPipe, ClientStatusLabelPipe } from '../../../shared/client-status';
import { DetailRow } from '../../../shared/detail-row';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StatusChip } from '../../../shared/ui/status-chip';
import { AvatarTone } from '../../../shared/ui/avatar';
import { AddBeneficiaryDialog } from './add-beneficiary-dialog';
import { Beneficiary, BeneficiaryItem } from './beneficiary-item';
import { EditContractDialog } from './edit-contract-dialog';
import { EditNotesDialog } from './edit-notes-dialog';

function initials(name: string | null): string {
	const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return '?';
	const first = parts[0][0];
	const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
	return (first + last).toUpperCase();
}

function toBeneficiary(p: ClientPerson): Beneficiary {
	return {
		id: p.id,
		name: p.name ?? '-',
		relationship: p.main ? 'Titular' : 'Beneficiário',
		cardNumber: p.cardNumber ?? '-',
		initials: initials(p.name),
		avatarTone: (p.main ? 'primary' : 'accent') satisfies AvatarTone,
		gender: p.gender,
		birthDate: p.birthDate,
		email: p.email,
		phone: p.phone ?? '-',
		idCard: p.identNumber ?? '-',
		nif: p.nif ?? '-',
		street: p.street,
		house: p.house,
		zipcode: p.zipcode,
		city: p.city,
		active: p.status === 1,
	};
}

@Component({
	selector: 'app-client-details-tab',
	imports: [
		MatButtonModule,
		MatCardModule,
		MatIconModule,
		DatePipe,
		CurrencyPipe,
		ClientStatusLabelPipe,
		ClientStatusBadgeVariantPipe,
		DetailRow,
		Skeleton,
		StatusChip,
		BeneficiaryItem,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './client-details-tab.html',
	styleUrl: './client-details-tab.scss',
})
export class ClientDetailsTab {
	private readonly clientsService = inject(ClientsService);
	private readonly matDialog = inject(MatDialog);

	protected readonly client = this.clientsService.client;
	protected readonly isLoading = this.clientsService.isClientLoading;
	protected readonly error = this.clientsService.clientError;

	protected readonly beneficiaryItems = computed(() =>
		(this.client()?.persons ?? []).map((person) => ({ person, beneficiary: toBeneficiary(person) })),
	);
	protected readonly activeBeneficiariesCount = computed(
		() => this.beneficiaryItems().filter((item) => item.beneficiary.active).length,
	);

	protected openAddBeneficiary(clientId: number): void {
		this.matDialog.open(AddBeneficiaryDialog, {
			data: { clientId },
			width: '700px',
			maxWidth: '90vw',
		});
	}

	protected openEditContract(client: ClientDetail): void {
		this.matDialog.open(EditContractDialog, {
			data: { client },
			width: '560px',
			maxWidth: '90vw',
		});
	}

	protected openEditNotes(client: ClientDetail): void {
		this.matDialog.open(EditNotesDialog, {
			data: { client },
			width: '600px',
			maxWidth: '90vw',
		});
	}
}
