import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  isDevMode,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Icon } from './icon';

const VARIANT_NAMES: Record<string, string> = {
  A: 'Conta corrente',
  B: 'Resumo',
  C: 'Cronologia',
};

/**
 * Barra flutuante para alternar entre protótipos de listagem, só em desenvolvimento
 * (`isDevMode()` — nunca chega a produção mesmo que a rota fique esquecida atrás). Navega por
 * query param (`?variant=`), para o URL ficar partilhável e sobreviver a reload; as setas do
 * teclado fazem o mesmo, exceto quando o foco está num campo de escrita.
 */
@Component({
  selector: 'app-prototype-switcher',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (devMode) {
      <div class="pswitch" role="group" aria-label="Alternar protótipo de listagem">
        <button
          type="button"
          class="pswitch__btn"
          [disabled]="!canGo(-1)"
          aria-label="Protótipo anterior"
          (click)="go(-1)"
        >
          <app-icon name="left" />
        </button>
        <span class="pswitch__label">{{ current() }} ({{ currentName() }})</span>
        <button
          type="button"
          class="pswitch__btn"
          [disabled]="!canGo(1)"
          aria-label="Protótipo seguinte"
          (click)="go(1)"
        >
          <app-icon name="right" />
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      position: fixed;
      left: 50%;
      bottom: var(--space-16);
      transform: translateX(-50%);
      z-index: 1000;
    }

    .pswitch {
      display: flex;
      align-items: center;
      gap: var(--space-10);
      padding: var(--space-6) var(--space-10);
      border-radius: 999px;
      background: var(--fg);
      color: var(--bg);
      box-shadow: var(--shadow-3);
      font-size: var(--text-13);
      font-weight: 590;
    }

    .pswitch__btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      flex: none;
      border: 0;
      border-radius: 50%;
      background: color-mix(in oklab, var(--bg) 18%, transparent);
      color: var(--bg);
      cursor: pointer;
      transition: background 0.12s;

      &:hover:not(:disabled) {
        background: color-mix(in oklab, var(--bg) 32%, transparent);
      }

      &:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      svg,
      app-icon svg {
        width: 14px;
        height: 14px;
      }
    }

    .pswitch__label {
      min-width: 140px;
      text-align: center;
      letter-spacing: 0.01em;
    }
  `,
})
export class PrototypeSwitcher {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly variants = input.required<string[]>();
  readonly current = input.required<string>();

  protected readonly devMode = isDevMode();
  protected readonly currentName = computed(() => VARIANT_NAMES[this.current()] ?? this.current());

  @HostListener('window:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (!this.devMode || this.isTypingTarget(event.target)) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      this.go(-1);
    } else if (event.key === 'ArrowRight') {
      this.go(1);
    }
  }

  protected canGo(direction: 1 | -1): boolean {
    const nextIndex = this.variants().indexOf(this.current()) + direction;
    return nextIndex >= 0 && nextIndex < this.variants().length;
  }

  protected go(direction: 1 | -1): void {
    const variants = this.variants();
    const nextIndex = variants.indexOf(this.current()) + direction;
    if (nextIndex < 0 || nextIndex >= variants.length) {
      return;
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { variant: variants[nextIndex] },
      replaceUrl: true,
    });
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
  }
}
