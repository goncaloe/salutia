import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { ClientsService } from '../../services/clients-service';

@Component({
	selector: 'app-clients-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [HlmSkeletonImports],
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

	protected statusBadgeClass(statusText: string): string {
		switch (statusText) {
			case 'Activo':
				return 'bg-emerald-100 text-emerald-700';
			case 'Cancelado':
				return 'bg-red-100 text-red-700';
			case 'Espera Validação':
				return 'bg-gray-100 text-gray-700';
			default:
				return 'bg-gray-100 text-gray-700';
		}
	}
}
