import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let uid = 0;

/**
 * Botão que o utilizador não pode acionar. Mantém-se focável e no fluxo de tabulação de
 * propósito - o motivo aparece ao foco e ao rato, e um leitor de ecrã lê-o pelo
 * `aria-describedby`. `aria-disabled` anuncia-o como indisponível sem lhe tirar o foco;
 * premi-lo (rato ou teclado) não dispara nada.
 *
 * Atributo sobre um `<button class="btn …">` já existente - as classes e o conteúdo do
 * botão ficam como estão:
 *
 *     <button class="btn btn--ghost btn--sm" type="button" appBlocked="Edição ainda não disponível">
 *       Editar
 *     </button>
 */
@Component({
  selector: 'button[appBlocked]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // aria-hidden no motivo: fica fora do nome acessível do botão (senão colava-se ao rótulo),
  // mas o aria-describedby lê-lhe o texto na mesma - é assim que se anuncia o motivo.
  template: `
    <ng-content />
    <span class="blocked__reason" [id]="reasonId" aria-hidden="true">{{ reason() }}</span>
  `,
  host: {
    class: 'blocked',
    'aria-disabled': 'true',
    '[attr.aria-describedby]': 'reasonId',
    '(click)': 'swallow($event)',
    '(keydown.enter)': 'swallow($event)',
    '(keydown.space)': 'swallow($event)',
  },
})
export class BlockedButton {
  readonly reason = input.required<string>({ alias: 'appBlocked' });

  protected readonly reasonId = `blocked-reason-${(uid += 1)}`;

  protected swallow(event: Event): void {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
