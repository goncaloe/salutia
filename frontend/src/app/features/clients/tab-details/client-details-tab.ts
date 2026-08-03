import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../../services/clients-service';
import { ClientStatusBadgeClassPipe, ClientStatusLabelPipe } from '../../../shared/client-status';
import { EditContractDialog } from './edit-contract-dialog';
import { EditNotesDialog } from './edit-notes-dialog';

@Component({
	selector: 'app-client-details-tab',
	imports: [
		HlmButtonImports,
		HlmCardImports,
		HlmSkeletonImports,
		DatePipe,
		CurrencyPipe,
		ClientStatusLabelPipe,
		ClientStatusBadgeClassPipe,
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
}
