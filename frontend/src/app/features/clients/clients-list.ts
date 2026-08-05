import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideSearch } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../services/clients-service';
import {
	CLIENT_STATUS_FILTER_OPTIONS,
	ClientStatusBadgeVariantPipe,
	ClientStatusLabelPipe,
} from '../../shared/client-status';

@Component({
	selector: 'app-clients-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		RouterLink,
		HlmSkeletonImports,
		HlmPaginationImports,
		HlmInputGroupImports,
		HlmDropdownMenuImports,
		HlmButtonImports,
		HlmBadgeImports,
		NgIcon,
		ClientStatusLabelPipe,
		ClientStatusBadgeVariantPipe,
	],
	providers: [provideIcons({ lucideSearch, lucideChevronDown })],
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
	protected readonly statusFilter = this.clientsService.statusFilter;
	protected readonly statusFilterOptions = CLIENT_STATUS_FILTER_OPTIONS;

	protected contractNumber(id: number): string {
		return `N-${id}`;
	}

	protected onSearchInput(event: Event): void {
		this.clientsService.searchTerm.set((event.target as HTMLInputElement).value);
	}

	protected isStatusSelected(code: number): boolean {
		return this.statusFilter().includes(code);
	}

	protected toggleStatus(code: number): void {
		const current = this.statusFilter();
		this.clientsService.statusFilter.set(
			current.includes(code) ? current.filter((c) => c !== code) : [...current, code],
		);
	}
}
