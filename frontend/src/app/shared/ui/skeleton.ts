import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    class: 'skeleton',
    'aria-hidden': 'true',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  styles: `
    .skeleton {
      display: block;
      border-radius: 0.375rem;
      background: var(--mat-sys-surface-variant);
      animation: shimmer 1.5s ease-in-out infinite;
    }

    @keyframes shimmer {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }
  `,
})
export class Skeleton {
  readonly width = input<string>('100%');
  readonly height = input<string>('1rem');
}
