import { Injectable, computed, effect, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

export interface Client {
	id: number;
	userName: string | null;
	nif: string | null;
	hasCard: boolean;
	cardId: number | null;
	cardName: string | null;
	totalClients: number | null;
	cardSent: boolean;
	status: number | null;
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
	readonly searchTerm = signal('');
	readonly statusFilter = signal<number[]>([]);

	private readonly debouncedSearchTerm = toSignal(
		toObservable(this.searchTerm).pipe(debounceTime(300), distinctUntilChanged()),
		{ initialValue: '' },
	);

	private readonly clientsPage = httpResource<ClientsPageResponse>(
		() => {
			const params = new URLSearchParams({
				page: String(this.currentPage() - 1),
				size: String(this.pageSize()),
			});
			const search = this.debouncedSearchTerm().trim();
			if (search) {
				params.set('search', search);
			}
			for (const code of this.statusFilter()) {
				params.append('statusCodes', String(code));
			}
			return `${CLIENTS_API_URL}?${params}`;
		},
		{ defaultValue: { content: [], totalElements: 0 } },
	);

	readonly clients = computed(() => this.clientsPage.value().content);
	readonly totalItems = computed(() => this.clientsPage.value().totalElements);
	readonly isLoading = this.clientsPage.isLoading;
	readonly error = this.clientsPage.error;

	constructor() {
		effect(() => {
			this.debouncedSearchTerm();
			this.statusFilter();
			this.currentPage.set(1);
		});
	}
}
