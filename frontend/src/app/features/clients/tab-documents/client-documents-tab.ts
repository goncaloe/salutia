import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';

import { ClientDocument, DocumentsService } from '../../../services/documents-service';
import { FileSizePipe } from '../../../shared/file-size';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { DeleteDocumentDialog } from './delete-document-dialog';
import { DocumentUploadPanel } from './document-upload-panel';

/**
 * Separador Documentos: a tabela dos ficheiros do cliente, num card, e a secção de envio
 * que abre por cima dele. Os bytes vivem em S3 (LocalStack em desenvolvimento); a listagem vem do
 * Postgres e continua a desenhar mesmo que o armazenamento esteja indisponível.
 */
@Component({
  selector: 'app-client-documents-tab',
  imports: [DatePipe, FileSizePipe, Icon, Skeleton, DocumentUploadPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-documents-tab.html',
  styleUrl: './client-documents-tab.scss',
})
export class ClientDocumentsTab {
  private readonly route = inject(ActivatedRoute);
  private readonly documentsService = inject(DocumentsService);
  private readonly matDialog = inject(MatDialog);

  // O template liga-o ao painel de envio; por isso é protected e não private.
  protected readonly clientId: number;

  protected readonly documents = this.documentsService.documents;
  protected readonly isLoading = this.documentsService.isLoading;
  protected readonly error = this.documentsService.error;

  protected readonly isUploadOpen = signal(false);

  constructor() {
    // O clientId vive no parent route (clients/:id); esta rota (documents) não declara params
    // próprios.
    this.clientId = Number(this.route.parent?.snapshot.paramMap.get('id'));
    this.documentsService.selectedClientId.set(this.clientId);
  }

  protected toggleUpload(): void {
    this.isUploadOpen.update((open) => !open);
  }

  protected onPanelClosed(): void {
    this.isUploadOpen.set(false);
  }

  protected confirmDelete(document: ClientDocument): void {
    this.matDialog.open(DeleteDocumentDialog, {
      width: '440px',
      maxWidth: '90vw',
      data: { clientId: this.clientId, document },
    });
  }

  // Âncoras, nunca window.open: perde clique do meio, ctrl-clique e "copiar endereço da
  // ligação". Também não fetch + Blob: bufferizaria o ficheiro inteiro em memória. Isto
  // parte no dia em que houver autenticação por token bearer - aí passa a blob ou a um URL
  // assinado de curta duração.
  protected contentUrl(document: ClientDocument, download = false): string {
    return this.documentsService.contentUrl(this.clientId, document.id, download);
  }
}