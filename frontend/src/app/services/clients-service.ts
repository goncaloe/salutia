import { Injectable, computed, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

export interface Client {
	id: number;
	userName: string | null;
	nif: string | null;
	hasCard: boolean;
	cardId: number | null;
	cardName: string | null;
	totalClients: number | null;
	cardSent: boolean;
	status: string | null;
}

interface ClientsPageResponse {
	content: Client[];
	totalElements: number;
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CLIENTS_API_URL = 'http://localhost:8080/api/clients';

@Injectable({ providedIn: 'root' })
export class ClientsService {
	readonly currentPage = signal(1);
	readonly pageSize = signal(10);

	private readonly clientsPage = httpResource<ClientsPageResponse>(
		() => `${CLIENTS_API_URL}?page=${this.currentPage() - 1}&size=${this.pageSize()}`,
		{ defaultValue: { content: [], totalElements: 0 } },
	);

	readonly clients = computed(() => this.clientsPage.value().content);
	readonly totalItems = computed(() => this.clientsPage.value().totalElements);
	readonly isLoading = this.clientsPage.isLoading;
	readonly error = this.clientsPage.error;
}
