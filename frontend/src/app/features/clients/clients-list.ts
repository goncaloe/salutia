import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../services/clients-service';
import { ClientStatusBadgeClassPipe, ClientStatusLabelPipe } from '../../shared/client-status';

@Component({
	selector: 'app-clients-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [HlmSkeletonImports, ClientStatusLabelPipe, ClientStatusBadgeClassPipe],
	templateUrl: './clients-list.html',
})
export class ClientsList {
	private readonly clientsService = inject(ClientsService);

	protected readonly clients = this.clientsService.clients.value;
	protected readonly isLoading = this.clientsService.clients.isLoading;
	protected readonly error = this.clientsService.clients.error;

	protected contractNumber(id: number): string {
		return `N-${id}`;
	}
}
