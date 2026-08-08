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
      padding: 0.375rem 1rem;
      font-size: 0.875rem;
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
