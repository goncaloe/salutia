import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';

import { Icon } from './icon';

/**
 * Cabeçalho de mat-dialog — markup e medidas de docs/design/assets/crm.js:282-288 (.modal__h):
 * padding 12px 14px, borda inferior e botão de fecho .btn--ghost.btn--icon.btn--sm à direita.
 *
 *     <app-dialog-header>Editar Contrato</app-dialog-header>
 *     <app-dialog-header>
 *       Adicionar Beneficiário
 *       <span class="pill pill--mute pill--bare">Recalcula o prémio</span>
 *     </app-dialog-header>
 */
@Component({
  selector: 'app-dialog-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, Icon],
  host: { class: 'dialog-header' },
  template: `
    <h2 mat-dialog-title><ng-content /></h2>
    <button
      class="btn btn--ghost btn--icon btn--sm"
      type="button"
      mat-dialog-close
      aria-label="Fechar"
    >
      <app-icon name="x" />
    </button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
    }

    // .mat-mdc-dialog-title não tem margin/padding próprios alcançáveis por token — a
    // especificidade do atributo de encapsulamento deste componente é que garante a
    // sobreposição às regras estruturais do Material (mesmo padrão de nav-main.scss).
    .mat-mdc-dialog-title {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: 0;
      line-height: 1.3;

      // hack de alinhamento de baseline do MDC (força height: 40px) — desnecessário aqui,
      // a altura da linha já vem do próprio flex row.
      &::before {
        display: none;
      }
    }

    button {
      flex: none;
      margin-left: auto;
    }
  `,
})
export class DialogHeader {}
