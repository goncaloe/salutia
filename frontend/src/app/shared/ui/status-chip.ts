import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ClientStatusTone } from '../client-status';

@Component({
  selector: 'app-status-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    class: 'pill',
    '[class.pill--ok]': "tone() === 'success'",
    '[class.pill--warn]': "tone() === 'warning'",
    '[class.pill--bad]': "tone() === 'danger'",
    '[class.pill--mute]': "tone() === 'neutral'",
    '[class.pill--info]': "tone() === 'primary'",
    '[class.pill--bare]': 'bare()',
  },
})
export class StatusChip {
  readonly tone = input.required<ClientStatusTone>();
  readonly bare = input(false);
}
