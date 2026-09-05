import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ClientRecurrent } from '../../../services/recurrents-service';
import { PaymentBadgePipe } from '../../../shared/payment-badge';
import { PaymentMethodLabelPipe } from '../../../shared/payment-method';
import { RecurrentIntervalLabelPipe } from '../../../shared/recurrent-interval';
import { BlockedButton } from '../../../shared/ui/blocked-button';
import { Icon } from '../../../shared/ui/icon';
import { StatusChip } from '../../../shared/ui/status-chip';

interface YearGroup {
  year: number;
  items: ClientRecurrent[];
}

type MarkerTone = 'ok' | 'warn' | 'bad' | 'wait';
type DotTone = 'ok' | 'bad' | 'wait';

const PAYMENT_PAID = 2;
const PAYMENT_UNPAID = 3;

/**
 * C — Cronologia. Sem tabela: linhas ricas ao estilo beneficiary-item, agrupadas por ano, cada
 * recorrente como um evento com marcador colorido e as parcelas como sub-eventos indentados.
 * Sem barra de progresso: o estado lê-se pela cor do marcador. Affordance primária: ver a
 * história do contrato e as falhas saltarem à vista.
 */
@Component({
  selector: 'app-prototype-variant-c-timeline',
  imports: [
    CurrencyPipe,
    DatePipe,
    PaymentBadgePipe,
    PaymentMethodLabelPipe,
    RecurrentIntervalLabelPipe,
    BlockedButton,
    Icon,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './prototype-variant-c-timeline.html',
  styleUrl: './prototype-variant-c-timeline.scss',
})
export class PrototypeVariantCTimeline {
  readonly recurrents = input.required<ClientRecurrent[]>();

  protected readonly groupedByYear = computed<YearGroup[]>(() => {
    const groups = new Map<number, ClientRecurrent[]>();
    for (const recurrent of this.recurrents()) {
      const year = recurrent.startAt ? new Date(recurrent.startAt).getFullYear() : 0;
      const bucket = groups.get(year);
      if (bucket) {
        bucket.push(recurrent);
      } else {
        groups.set(year, [recurrent]);
      }
    }
    return [...groups.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, items]) => ({ year, items }));
  });

  protected markerTone(recurrent: ClientRecurrent): MarkerTone {
    const invoiced = recurrent.invoiced ?? 0;
    const paid = recurrent.paid ?? 0;
    if (invoiced <= 0) return 'wait';
    if (paid >= invoiced) return 'ok';
    if (paid > 0) return 'warn';
    return 'bad';
  }

  protected paymentDotTone(status: number | null): DotTone {
    if (status === PAYMENT_PAID) return 'ok';
    if (status === PAYMENT_UNPAID) return 'bad';
    return 'wait';
  }
}
