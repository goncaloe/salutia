import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Icon } from '../../../shared/ui/icon';

@Component({
  selector: 'app-client-history-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <section class="card">
      <div class="empty">
        <app-icon name="clock" />
        <b>Histórico</b>
        Esta área ainda não está disponível.
      </div>
    </section>
  `,
})
export class ClientHistoryTab {}
