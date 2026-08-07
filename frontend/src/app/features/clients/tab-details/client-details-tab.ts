import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientPerson, ClientsService } from '../../../services/clients-service';
import { ClientStatusBadgeVariantPipe, ClientStatusLabelPipe } from '../../../shared/client-status';
import { DetailRow } from '../../../shared/detail-row';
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
		avatarClass: p.main ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700',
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
		HlmBadgeImports,
		HlmButtonImports,
		HlmCardImports,
		HlmSkeletonImports,
		DatePipe,
		CurrencyPipe,
		ClientStatusLabelPipe,
		ClientStatusBadgeVariantPipe,
		DetailRow,
		BeneficiaryItem,
		AddBeneficiaryDialog,
		EditContractDialog,
		EditNotesDialog,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './client-details-tab.html',
})
export class ClientDetailsTab {
	private readonly clientsService = inject(ClientsService);

	protected readonly client = this.clientsService.client;
	protected readonly isLoading = this.clientsService.isClientLoading;
	protected readonly error = this.clientsService.clientError;

	protected readonly beneficiaryItems = computed(() =>
		(this.client()?.persons ?? []).map((person) => ({ person, beneficiary: toBeneficiary(person) })),
	);
	protected readonly activeBeneficiariesCount = computed(
		() => this.beneficiaryItems().filter((item) => item.beneficiary.active).length,
	);
}
