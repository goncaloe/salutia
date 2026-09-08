import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface ClientDocument {
  id: number;
  filename: string;
  description: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string | null;
}

// TODO: mover para environment.ts quando essa infra existir no projeto
const CLIENTS_API_URL = '/api/clients';

@Injectable({ providedIn: 'root' })
export class DocumentsService {
  private readonly http = inject(HttpClient);

  readonly selectedClientId = signal<number | null>(null);

  // defaultValue (como em RecurrentsService) é obrigatório aqui: sem ele, ler .value()
  // depois de um erro lança (ResourceValueError) em vez de devolver undefined, e a cadeia de
  // estados do ecrã nunca chega a mostrar o .error-box - fica presa no skeleton.
  private readonly documentsResource = httpResource<ClientDocument[]>(
    () => {
      const id = this.selectedClientId();
      return id != null ? `${CLIENTS_API_URL}/${id}/documents` : undefined;
    },
    { defaultValue: [] },
  );

  readonly documents = computed(() => this.documentsResource.value() ?? []);
  readonly isLoading = this.documentsResource.isLoading;
  readonly error = this.documentsResource.error;

  constructor() {
    // O ecrã mostra uma mensagem simples; o detalhe técnico (estado HTTP, URL, corpo) fica aqui
    // para quem estiver a diagnosticar pela consola.
    effect(() => {
      const err = this.documentsResource.error();
      if (err) {
        console.error('Salutia: falha ao carregar os documentos do cliente', err);
      }
    });
  }

  // Nunca definir Content-Type aqui: num multipart, o boundary é escolhido pelo browser e
  // um header manual perde-o, chegado o servidor a um corpo malformado com uma mensagem de
  // erro que não aponta para esta linha.
  upload(clientId: number, file: File, description: string): Observable<ClientDocument> {
    const form = new FormData();
    form.append('file', file);
    form.append('description', description);

    return this.http
      .post<ClientDocument>(`${CLIENTS_API_URL}/${clientId}/documents`, form)
      .pipe(tap((created) => this.documentsResource.update((list) => [created, ...list])));
  }

  remove(clientId: number, documentId: number): Observable<void> {
    return this.http
      .delete<void>(`${CLIENTS_API_URL}/${clientId}/documents/${documentId}`)
      .pipe(
        tap(() => this.documentsResource.update((list) => list.filter((d) => d.id !== documentId))),
      );
  }

  contentUrl(clientId: number, documentId: number, download = false): string {
    const suffix = download ? '?download=true' : '';
    return `${CLIENTS_API_URL}/${clientId}/documents/${documentId}/content${suffix}`;
  }
}
