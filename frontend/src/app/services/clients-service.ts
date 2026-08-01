import { Injectable } from '@angular/core';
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

// TODO: mover para environment.ts quando essa infra existir no projeto
const CLIENTS_API_URL = 'http://localhost:8080/api/clients';

@Injectable({ providedIn: 'root' })
export class ClientsService {
	readonly clients = httpResource<Client[]>(() => CLIENTS_API_URL, {
		defaultValue: [],
	});
}
