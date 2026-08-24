import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

import { Icon } from './icon';

const ELLIPSIS = '…';

/** Número fixo de itens por página, em toda a aplicação — sem opção de o utilizador alterar. */
export const PAGE_SIZE = 20;

/**
 * Barra de paginação partilhada — markup e comportamento de docs/design/assets/crm.js:714-743.
 * Os estilos (.pager*) ficam locais: nenhum outro ficheiro visa estas classes directamente.
 *
 * `page` é two-way: liga-se directamente ao signal do serviço, sem adaptação — repara que
 * se liga o signal, não o seu valor.
 *
 *     <app-pager [(page)]="currentPage" [total]="totalItems()" unit="clientes" />
 */
@Component({
  selector: 'app-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'pager' },
  styles: `
    .pager {
      display: flex;
      align-items: center;
      gap: var(--space-8);
      flex-wrap: wrap;
      padding: var(--space-8) var(--space-12);
      border-top: 1px solid var(--border);
      font-size: var(--text-13);
      color: var(--muted);
    }

    // três colunas de largura igual: o grupo central fica sempre centrado na
    // barra, independentemente da largura do conteúdo lateral.
    .pager__side {
      flex: 1;
      display: flex;
      align-items: center;
      gap: var(--space-8);
      min-width: 0;
    }

    .pager__side--end {
      justify-content: flex-end;
    }

    .pager__n {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      justify-content: center;

      button {
        min-width: 26px;
        height: 26px;
        padding: 0 var(--space-6);
        border-radius: var(--r-s);
        border: 1px solid transparent;
        background: transparent;
        color: var(--fg-2);
        font-size: var(--text-13);
        font-weight: 550;
        cursor: pointer;
        font-variant-numeric: tabular-nums;

        &:hover {
          background: var(--surface-3);
        }

        &[aria-current='page'] {
          background: var(--surface);
          border-color: var(--border-str);
          color: var(--fg);
          box-shadow: var(--shadow-1);
        }

        &[disabled] {
          opacity: 0.35;
          pointer-events: none;
        }

        svg,
        app-icon svg {
          width: 13px;
          height: 13px;
        }
      }

      .gap {
        color: var(--muted);
        padding: 0 var(--space-2);
      }
    }
  `,
  template: `
    <div class="pager__side">
      <span>Página {{ page() }} de {{ totalPages() }}</span>
    </div>

    <nav class="pager__n" aria-label="Paginação">
      <button
        type="button"
        [disabled]="page() === 1"
        (click)="goToPage(page() - 1)"
        aria-label="Página anterior"
      >
        <app-icon name="left" />
      </button>
      @for (n of pageNumbers(); track $index) {
        @if (n === '…') {
          <span class="gap" aria-hidden="true">…</span>
        } @else {
          <button
            type="button"
            [attr.aria-label]="'Página ' + n"
            [attr.aria-current]="n === page() ? 'page' : null"
            (click)="goToPage(n)"
          >
            {{ n }}
          </button>
        }
      }
      <button
        type="button"
        [disabled]="page() === totalPages()"
        (click)="goToPage(page() + 1)"
        aria-label="Página seguinte"
      >
        <app-icon name="right" />
      </button>
    </nav>

    <div class="pager__side pager__side--end">
      <span aria-live="polite">{{ total() }} {{ unit() }}</span>
    </div>
  `,
})
export class Pager {
  /** Página actual, 1-based (o backend é 0-based; a conversão é do serviço). */
  readonly page = model.required<number>();
  readonly total = input.required<number>();
  readonly unit = input('registos');

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / PAGE_SIZE)),
  );

  // páginas próximas da actual + primeira/última, com "…" a preencher os saltos
  // (docs/design/assets/crm.js:719-723).
  protected readonly pageNumbers = computed(() => {
    const pages = this.totalPages();
    const current = this.page();
    const nums: (number | typeof ELLIPSIS)[] = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - current) <= 1) {
        nums.push(i);
      } else if (nums[nums.length - 1] !== ELLIPSIS) {
        nums.push(ELLIPSIS);
      }
    }
    return nums;
  });

  protected goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) {
      return;
    }
    this.page.set(page);
  }
}
