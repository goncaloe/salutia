import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-detail-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="label">{{ label() }}</span>
    <span class="value"><ng-content /></span>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 180px 1fr;
      align-items: center;
      padding: var(--space-6) var(--space-16);
      font-size: var(--text-14);
    }

    .label {
      color: var(--mat-sys-on-surface-variant);
    }

    .value {
      font-weight: 500;
    }
  `,
})
export class DetailRow {
  readonly label = input.required<string>();
}
