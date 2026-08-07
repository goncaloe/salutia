import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { ClientsService } from '../../services/clients-service';

@Component({
	selector: 'app-client-view',
	imports: [MatTabsModule, RouterLink, RouterLinkActive, RouterOutlet],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './client-view.html',
	styleUrl: './client-view.scss',
})
export class ClientView {
	private readonly route = inject(ActivatedRoute);
	private readonly clientsService = inject(ClientsService);

	protected readonly clientId = Number(this.route.snapshot.paramMap.get('id'));
	protected readonly client = this.clientsService.client;
	protected readonly isLoading = this.clientsService.isClientLoading;
	protected readonly mainPersonName = computed(
		() => this.client()?.persons.find((p) => p.main)?.name ?? null,
	);

	protected readonly tabs = [
		{ path: 'details', label: 'Detalhes' },
		{ path: 'recurrents', label: 'Recorrentes' },
		{ path: 'documents', label: 'Documentos' },
		{ path: 'history', label: 'Histórico' },
	];

	constructor() {
		this.clientsService.selectedClientId.set(this.clientId);
	}
}
