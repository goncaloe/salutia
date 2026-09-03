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
    :host {
      display: block;
      border-radius: var(--r-m);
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

    // Movimento reduzido: o marcador assenta num tom fixo, legível como espera - não
    // congelado a meio de um ciclo de brilho.
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
        opacity: 0.7;
      }
    }
  `,
})
export class Skeleton {
  readonly width = input<string>('100%');
  readonly height = input<string>('1rem');
}
