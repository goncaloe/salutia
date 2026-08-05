import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../../services/clients-service';
import { ClientStatusBadgeVariantPipe, ClientStatusLabelPipe } from '../../../shared/client-status';
import { DetailRow } from '../../../shared/detail-row';
import { Beneficiary, BeneficiaryItem } from './beneficiary-item';
import { EditContractDialog } from './edit-contract-dialog';
import { EditNotesDialog } from './edit-notes-dialog';

// TODO: substituir por beneficiários reais quando o endpoint do cliente os expuser
const MOCK_BENEFICIARIES: Beneficiary[] = [
	{
		id: 1,
		name: 'Marina Serviços',
		relationship: 'Tomador',
		number: '28746354',
		initials: 'MS',
		avatarClass: 'bg-blue-100 text-blue-700',
		bio: 'Feminino · 18/03/1979 (47 anos) · Limpeza e manutenção',
		email: 'geral@marinaservicos.pt',
		phone: '+351 21 943 2280',
		idCard: '11204863',
		nif: '503 214 876',
		address: 'Rua de Santa Catarina, 112 · 3.º, 4000-447 Porto',
		active: true,
	},
	{
		id: 2,
		name: 'Cláudia Meireles',
		relationship: 'Esposa',
		number: '28746355',
		initials: 'CM',
		avatarClass: 'bg-purple-100 text-purple-700',
		bio: 'Feminino · 12/07/1983 (43 anos) · Técnica administrativa',
		email: 'claudia.meireles@gmail.com',
		phone: '+351 91 422 7710',
		idCard: '13928740',
		nif: '224 583 901',
		address: 'Av. da Liberdade, 45 · 2.º Dto, 1250-145 Lisboa',
		active: true,
	},
	{
		id: 3,
		name: 'Tomás Meireles',
		relationship: 'Filho',
		number: '28746356',
		initials: 'TM',
		avatarClass: 'bg-amber-100 text-amber-700',
		bio: 'Masculino · 03/02/2017 (9 anos) · Estudante',
		email: null,
		phone: '+351 96 318 5524',
		idCard: '25510873',
		nif: '319 480 265',
		address: 'Av. da Liberdade, 45 · 2.º Dto, 1250-145 Lisboa',
		active: true,
	},
];

@Component({
	selector: 'app-client-details-tab',
	imports: [
		HlmBadgeImports,
		HlmButtonImports,
		HlmCardImports,
		HlmSkeletonImports,
		NgIcon,
		DatePipe,
		CurrencyPipe,
		ClientStatusLabelPipe,
		ClientStatusBadgeVariantPipe,
		DetailRow,
		BeneficiaryItem,
		EditContractDialog,
		EditNotesDialog,
	],
	providers: [provideIcons({ lucidePlus })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './client-details-tab.html',
})
export class ClientDetailsTab {
	private readonly clientsService = inject(ClientsService);

	protected readonly client = this.clientsService.client;
	protected readonly isLoading = this.clientsService.isClientLoading;
	protected readonly error = this.clientsService.clientError;
	protected readonly beneficiaries = MOCK_BENEFICIARIES;
}
