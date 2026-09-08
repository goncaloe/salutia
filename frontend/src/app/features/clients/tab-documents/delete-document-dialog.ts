import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ClientDocument, DocumentsService } from '../../../services/documents-service';
import { DialogHeader } from '../../../shared/ui/dialog-header';

export interface DeleteDocumentDialogData {
  clientId: number;
  document: ClientDocument;
}

// Apagar é definitivo: remove a linha e o objeto no S3. Moldes: edit-notes-dialog.
@Component({
  selector: 'app-delete-document-dialog',
  imports: [MatDialogModule, DialogHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delete-document-dialog.html',
  styleUrl: './delete-document-dialog.scss',
})
export class DeleteDocumentDialog {
  private readonly documentsService = inject(DocumentsService);
  private readonly dialogRef = inject(MatDialogRef<DeleteDocumentDialog>);
  protected readonly data = inject<DeleteDocumentDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected deleteDocument(): void {
    this.saving.set(true);
    this.saveError.set(null);

    this.documentsService.remove(this.data.clientId, this.data.document.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.saveError.set('Não foi possível apagar o documento.');
      },
    });
  }
}