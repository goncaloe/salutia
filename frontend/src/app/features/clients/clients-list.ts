import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../services/clients-service';
import { ClientStatusBadgeClassPipe, ClientStatusLabelPipe } from '../../shared/client-status';

@Component({
	selector: 'app-clients-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		HlmSkeletonImports,
		HlmPaginationImports,
		HlmInputGroupImports,
		NgIcon,
		ClientStatusLabelPipe,
		ClientStatusBadgeClassPipe,
	],
	providers: [provideIcons({ lucideSearch })],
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
	protected readonly searchTerm = this.clientsService.searchTerm;

	protected contractNumber(id: number): string {
		return `N-${id}`;
	}

	protected onSearchInput(event: Event): void {
		this.clientsService.searchTerm.set((event.target as HTMLInputElement).value);
	}
}
