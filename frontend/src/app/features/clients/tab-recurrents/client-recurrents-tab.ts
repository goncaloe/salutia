import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Icon } from '../../../shared/ui/icon';

@Component({
  selector: 'app-client-recurrents-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <section class="card">
      <div class="empty">
        <app-icon name="receipt" />
        <b>Recorrentes</b>
        Esta área ainda não está disponível.
      </div>
    </section>
  `,
})
export class ClientRecurrentsTab {}
