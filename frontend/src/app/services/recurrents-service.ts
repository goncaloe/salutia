import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

export interface ClientPayment {
  id: number;
  method: string | null;
  amount: number | null;
  paidAt: string | null;
  createdAt: string | null;
  error: number | null;
  status: number | null;
}

export interface ClientRecurrent {
  id: number;
  interval: string | null;
  recurrent: number | null;
  activation: number | null;
  total: number | null;
  paid: number | null;
  invoiced: number | null;
  credit: number | null;
  startAt: string | null;
  first: boolean;
  payments: ClientPayment[];
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CLIENTS_API_URL = 'http://localhost:8080/api/clients';

@Injectable({ providedIn: 'root' })
export class RecurrentsService {
  readonly selectedClientId = signal<number | null>(null);

  // defaultValue (como em ClientsService.clientsPage) é obrigatório aqui: sem ele, ler .value()
  // depois de um erro lança (ResourceValueError) em vez de devolver undefined, e a cadeia de
  // estados do ecrã nunca chega a mostrar o .error-box - fica presa no skeleton.
  private readonly recurrentsResource = httpResource<ClientRecurrent[]>(
    () => {
      const id = this.selectedClientId();
      return id != null ? `${CLIENTS_API_URL}/${id}/recurrents` : undefined;
    },
    { defaultValue: [] },
  );

  readonly recurrents = computed(() => this.recurrentsResource.value() ?? []);
  readonly isLoading = this.recurrentsResource.isLoading;
  readonly error = this.recurrentsResource.error;

  constructor() {
    // O ecrã mostra uma mensagem simples; o detalhe técnico (estado HTTP, URL, corpo) fica aqui
    // para quem estiver a diagnosticar pela consola.
    effect(() => {
      const err = this.recurrentsResource.error();
      if (err) {
        console.error('Salutia: falha ao carregar os recorrentes do cliente', err);
      }
    });
  }
}
