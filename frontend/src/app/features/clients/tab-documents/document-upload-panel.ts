import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';

import { DocumentsService } from '../../../services/documents-service';
import { FileSizePipe } from '../../../shared/file-size';
import { Icon } from '../../../shared/ui/icon';

interface PendingFile {
  id: number;
  file: File;
  description: string;
  status: 'idle' | 'sending' | 'done' | 'error';
  error: string | null;
}

// Sugestão do browser; a lista branca do backend é que manda.
const ACCEPT =
  '.pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx,.odt,.ods,.txt,.csv,' +
  'application/pdf,image/jpeg,image/png,image/webp,' +
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document,' +
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,' +
  'application/vnd.oasis.opendocument.text,application/vnd.oasis.opendocument.spreadsheet,' +
  'text/plain,text/csv';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

// Mesmas extensões do ACCEPT, em forma de lista para a pré-validação.
const EXTENSIONS = ACCEPT.split(',').filter((part) => part.startsWith('.'));

let nextPendingId = 0;

/**
 * Secção de envio da tab de documentos, no seu próprio card por cima do da tabela: lista
 * de ficheiros pendentes com descrição por linha, zona de largar e estado por linha. Componente próprio porque a tab já carrega a
 * cadeia de estados e a tabela - duas máquinas de estado num só componente OnPush deixa de
 * se ler (precedente: beneficiary-item sai de client-details-tab).
 */
@Component({
  selector: 'app-document-upload-panel',
  imports: [FileSizePipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './document-upload-panel.html',
  styleUrl: './document-upload-panel.scss',
})
export class DocumentUploadPanel {
  private readonly documentsService = inject(DocumentsService);

  readonly clientId = input.required<number>();
  readonly closed = output<void>();

  protected readonly ACCEPT = ACCEPT;
  protected readonly pending = signal<PendingFile[]>([]);
  protected readonly isDragging = signal(false);

  protected readonly isSending = computed(() =>
    this.pending().some((p) => p.status === 'sending'),
  );
  protected readonly readyToSend = computed(
    () => this.pending().some((p) => p.status === 'idle' || p.status === 'error') && !this.isSending(),
  );

  protected onChoose(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    // Permite escolher de novo o mesmo ficheiro: o change só dispara se a seleção mudar.
    input.value = '';
  }

  // Sem o preventDefault o browser navega para o ficheiro largado e a página desaparece.
  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  protected onDragLeave(): void {
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    this.addFiles(event.dataTransfer?.files ?? null);
  }

  protected setDescription(pending: PendingFile, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.pending.update((list) =>
      list.map((p) => (p.id === pending.id ? { ...p, description: value } : p)),
    );
  }

  protected remove(pending: PendingFile): void {
    this.pending.update((list) => list.filter((p) => p.id !== pending.id));
    this.maybeFinish();
  }

  protected cancel(): void {
    this.pending.set([]);
    this.closed.emit();
  }

  // Um pedido por ficheiro, cada linha com subscrição independente, para que uma falha não
  // cancele as restantes.
  protected submit(): void {
    for (const pending of this.pending()) {
      if (pending.status === 'idle' || pending.status === 'error') {
        this.send(pending);
      }
    }
  }

  // Pré-validação no cliente para o utilizador não esperar por um round trip de 10 MB só
  // para levar um 415/413. A do backend continua a ser a autoritativa.
  private addFiles(files: FileList | null): void {
    if (!files?.length) {
      return;
    }
    const additions: PendingFile[] = Array.from(files).map((file) => ({
      id: ++nextPendingId,
      file,
      description: '',
      ...this.preValidate(file),
    }));
    this.pending.update((list) => [...list, ...additions]);
  }

  private preValidate(file: File): { status: 'idle' | 'error'; error: string | null } {
    const extension = file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase();
    if (!extension || !EXTENSIONS.includes('.' + extension)) {
      return { status: 'error', error: 'Tipo de ficheiro não suportado' };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return { status: 'error', error: 'Ficheiro acima do limite de 10 MB' };
    }
    return { status: 'idle', error: null };
  }

  private send(pending: PendingFile): void {
    this.setPendingStatus(pending.id, { status: 'sending', error: null });

    this.documentsService
      .upload(this.clientId(), pending.file, pending.description)
      .subscribe({
        next: () => {
          this.setPendingStatus(pending.id, { status: 'done', error: null });
          this.maybeFinish();
        },
        error: (err) => {
          // A mensagem sai do estado HTTP: o corpo de erro do Spring não traz a mensagem.
          const message = this.errorMessage(err?.status);
          this.setPendingStatus(pending.id, { status: 'error', error: message });
        },
      });
  }

  private errorMessage(status: number | undefined): string {
    switch (status) {
      case 413:
        return 'Ficheiro acima do limite de 10 MB';
      case 415:
        return 'Tipo de ficheiro não suportado';
      case 503:
        return 'Armazenamento de ficheiros indisponível';
      default:
        return 'Não foi possível enviar o ficheiro.';
    }
  }

  private setPendingStatus(id: number, patch: Partial<PendingFile>): void {
    this.pending.update((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  // Quando todas ficam done, limpar a lista e fechar o painel. A tabela não precisa de
  // evento nenhum: o serviço já escreveu no signal partilhado.
  private maybeFinish(): void {
    const list = this.pending();
    if (list.length > 0 && list.every((p) => p.status === 'done')) {
      this.pending.set([]);
      this.closed.emit();
    }
  }
}