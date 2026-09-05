import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, debounceTime, distinctUntilChanged, tap } from 'rxjs';

import { PAGE_SIZE } from '../shared/ui/pager';

export interface Client {
  id: number;
  mainPersonName: string | null;
  nif: string | null;
  cardId: number | null;
  cardName: string | null;
  totalPersons: number | null;
  cardSent: boolean;
  status: number | null;
}

interface ClientsPageResponse {
  content: Client[];
  totalElements: number;
}

export interface ClientDetailCard {
  id: number;
  name: string | null;
  code: string | null;
  activationPrice: number | null;
  status: number | null;
}

export interface ClientPerson {
  id: number;
  main: boolean;
  name: string | null;
  email: string | null;
  cardNumber: string | null;
  gender: string | null;
  birthDate: string | null;
  identType: number | null;
  identNumber: string | null;
  nif: string | null;
  phone: string | null;
  paying: boolean;
  status: number | null;
  createdAt: string | null;
}

export interface ClientDetail {
  id: number;
  agentId: number | null;
  startAt: string | null;
  endAt: string | null;
  bankHolder: string | null;
  bankName: string | null;
  nib: string | null;
  zipcode: string | null;
  zipcode2: string | null;
  street: string | null;
  house: string | null;
  location: string | null;
  city: string | null;
  district: string | null;
  totalPersons: number | null;
  totalPaying: number | null;
  price: number | null;
  cardSent: boolean;
  autoRenew: boolean;
  notes: string | null;
  createdAt: string | null;
  status: number | null;
  card: ClientDetailCard | null;
  persons: ClientPerson[];
}

export interface ClientContractUpdate {
  agentId: number | null;
  cardSent: boolean;
  startAt: string | null;
  endAt: string | null;
  autoRenew: boolean;
  status: number | null;
}

export interface ClientPersonUpdate {
  name: string | null;
  email: string | null;
  cardNumber: string | null;
  gender: string | null;
  birthDate: string | null;
  identType: number | null;
  identNumber: string | null;
  nif: string | null;
  phone: string | null;
  paying: boolean;
  status: number | null;
}

export interface ClientPersonCreate {
  name: string | null;
  email: string | null;
  gender: string | null;
  birthDate: string | null;
  identType: number | null;
  identNumber: string | null;
  nif: string | null;
  phone: string | null;
  paying: boolean;
  status: number | null;
}

export interface ClientAddressUpdate {
  street: string;
  house: string;
  zipcode: string;
  city: string;
  location: string;
  district: string;
}

export interface ClientBankUpdate {
  bankHolder: string;
  bankName: string;
  nib: string;
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CLIENTS_API_URL = 'http://localhost:8080/api/clients';

@Injectable({ providedIn: 'root' })
export class ClientsService {
  private readonly http = inject(HttpClient);

  readonly currentPage = signal(1);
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
        size: String(PAGE_SIZE),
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

  readonly selectedClientId = signal<number | null>(null);

  // defaultValue (como em clientsPage acima) é obrigatório: sem ele, ler .value() depois de um
  // erro lança (ResourceValueError) em vez de devolver um valor vazio, e a página trava a meio
  // do skeleton em vez de mostrar o estado de erro de cada secção. Tem de ser "null", não
  // "undefined": passar defaultValue:undefined é indistinguível de não passar a opção nenhuma
  // (o tipo T da resource já admite undefined como "sem dados"), por isso não haveria aqui
  // nenhum valor default real a devolver no erro.
  private readonly clientDetail = httpResource<ClientDetail | null>(
    () => {
      const id = this.selectedClientId();
      return id != null ? `${CLIENTS_API_URL}/${id}` : undefined;
    },
    { defaultValue: null },
  );

  readonly client = computed(() => this.clientDetail.value());
  readonly isClientLoading = this.clientDetail.isLoading;
  readonly clientError = this.clientDetail.error;

  updateContract(id: number, payload: ClientContractUpdate): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${id}/contract`, payload)
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  updateNotes(id: number, notes: string): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${id}/notes`, { notes })
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  updatePerson(
    clientId: number,
    personId: number,
    payload: ClientPersonUpdate,
  ): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${clientId}/persons/${personId}`, payload)
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  createPerson(clientId: number, payload: ClientPersonCreate): Observable<ClientDetail> {
    return this.http
      .post<ClientDetail>(`${CLIENTS_API_URL}/${clientId}/persons`, payload)
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  updateAddress(clientId: number, payload: ClientAddressUpdate): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${clientId}/address`, payload)
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  updateBank(clientId: number, payload: ClientBankUpdate): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${clientId}/bank`, payload)
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  updateCard(clientId: number, cardId: number): Observable<ClientDetail> {
    return this.http
      .put<ClientDetail>(`${CLIENTS_API_URL}/${clientId}/card`, { cardId })
      .pipe(tap((updated) => this.clientDetail.set(updated)));
  }

  constructor() {
    effect(() => {
      this.debouncedSearchTerm();
      this.statusFilter();
      this.currentPage.set(1);
    });

    // O ecrã mostra uma mensagem simples; o detalhe técnico (estado HTTP, URL, corpo) fica aqui
    // para quem estiver a diagnosticar pela consola.
    effect(() => {
      const err = this.clientsPage.error();
      if (err) {
        console.error('Salutia: falha ao carregar a lista de clientes', err);
      }
    });

    effect(() => {
      const err = this.clientDetail.error();
      if (err) {
        console.error('Salutia: falha ao carregar o cliente', err);
      }
    });
  }
}
