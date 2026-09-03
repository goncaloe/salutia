import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Icon } from '../../../shared/ui/icon';

@Component({
  selector: 'app-client-documents-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <section class="card">
      <div class="empty">
        <app-icon name="file" />
        <b>Documentos</b>
        Esta área ainda não está disponível.
      </div>
    </section>
  `,
})
export class ClientDocumentsTab {}
