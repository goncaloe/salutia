import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../services/clients-service';
import { ClientStatusBadgeClassPipe, ClientStatusLabelPipe } from '../../shared/client-status';

@Component({
	selector: 'app-clients-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [HlmSkeletonImports, HlmPaginationImports, ClientStatusLabelPipe, ClientStatusBadgeClassPipe],
	templateUrl: './clients-list.html',
})
export class ClientsList {
	private readonly clientsService = inject(ClientsService);

	protected readonly clients = this.clientsService.clients;
	protected readonly isLoading = this.clientsService.isLoading;
	protected readonly error = this.clientsService.error;
	protected readonly totalItems = this.clientsService.totalItems;
	protected readonly currentPage = this.clientsService.currentPage;
	protected readonly pageSize = this.clientsService.pageSize;

	protected contractNumber(id: number): string {
		return `N-${id}`;
	}
}
