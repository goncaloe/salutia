import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

import { Icon } from './icon';

const ELLIPSIS = '…';

/**
 * Barra de paginação partilhada — markup e comportamento de docs/design/assets/crm.js:714-743.
 * Os estilos (.pager*) são globais, em src/styles/_components.scss.
 *
 * `page` e `pageSize` são two-way: ligam-se directamente aos signals do serviço, sem
 * adaptação — repara que se liga o signal, não o seu valor.
 *
 *     <app-pager [(page)]="currentPage" [(pageSize)]="pageSize" [total]="totalItems()" unit="clientes" />
 */
@Component({
  selector: 'app-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'pager' },
  template: `
    <div class="pager__side">
      @if (pageSizeOptions().length > 0) {
        <label class="row" style="gap: 5px">
          Itens por página
          <select
            class="inp"
            style="height: 24px; width: 62px; font-size: 12px"
            (change)="onPageSizeChange($event)"
          >
            <!-- [selected] em cada opção, e não [value] no select: o select é recriado a
                 cada refetch e perderia a selecção se dependesse do valor do elemento pai. -->
            @for (n of pageSizeOptions(); track n) {
              <option [value]="n" [selected]="n === pageSize()">{{ n }}</option>
            }
          </select>
        </label>
      }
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
      <span aria-live="polite">
        <b>{{ rangeFrom() }}–{{ rangeTo() }}</b> de {{ total() }} {{ unit() }}
      </span>
    </div>
  `,
})
export class Pager {
  /** Página actual, 1-based (o backend é 0-based; a conversão é do serviço). */
  readonly page = model.required<number>();
  readonly pageSize = model.required<number>();
  readonly total = input.required<number>();
  /** Uma lista vazia esconde o seletor de tamanho, mantendo o resto centrado. */
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50]);
  readonly unit = input('registos');

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );

  protected readonly rangeFrom = computed(() =>
    this.total() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1,
  );

  protected readonly rangeTo = computed(() =>
    Math.min(this.total(), this.page() * this.pageSize()),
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

  protected onPageSizeChange(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
    this.page.set(1);
  }
}
