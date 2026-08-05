import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
	lucideCircleAlert,
	lucideCircleCheck,
	lucideFileText,
	lucideIdCard,
	lucideMail,
	lucideMapPin,
	lucidePencil,
	lucidePhone,
	lucidePlus,
} from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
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
		HlmAvatarImports,
		HlmButtonImports,
		HlmCardImports,
		HlmSkeletonImports,
		NgIcon,
		DatePipe,
		CurrencyPipe,
		ClientStatusLabelPipe,
		ClientStatusBadgeClassPipe,
		EditContractDialog,
		EditNotesDialog,
	],
	providers: [
		provideIcons({
			lucideCircleAlert,
			lucideCircleCheck,
			lucideFileText,
			lucideIdCard,
			lucideMail,
			lucideMapPin,
			lucidePencil,
			lucidePhone,
			lucidePlus,
		}),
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
