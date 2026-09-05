import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { ClientRecurrent } from '../../../services/recurrents-service';
import { ClientStatusTone } from '../../../shared/client-status';
import { PaymentBadgePipe } from '../../../shared/payment-badge';
import { PaymentMethodLabelPipe } from '../../../shared/payment-method';
import { RecurrentIntervalLabelPipe } from '../../../shared/recurrent-interval';
import { BlockedButton } from '../../../shared/ui/blocked-button';
import { Icon } from '../../../shared/ui/icon';
import { StatusChip } from '../../../shared/ui/status-chip';

interface Totals {
  invoiced: number;
  paid: number;
  debt: number;
  credit: number;
}

interface AggregateStatus {
  label: string;
  tone: ClientStatusTone;
}

const PAID_STATUS = 2;
const UNPAID_STATUS = 3;

/**
 * B — Resumo com linhas expansíveis. Abre com os totais do contrato (é aqui, só aqui, que o
 * crédito aparece); por baixo, uma linha compacta por recorrente com um estado agregado, e as
 * parcelas só aparecem ao abrir. Affordance primária: perceber o estado da conta de relance e
 * abrir só o que interessa.
 */
@Component({
  selector: 'app-prototype-variant-b-summary',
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
  templateUrl: './prototype-variant-b-summary.html',
  styleUrl: './prototype-variant-b-summary.scss',
})
export class PrototypeVariantBSummary {
  readonly recurrents = input.required<ClientRecurrent[]>();

  private readonly openIds = signal<ReadonlySet<number>>(new Set<number>());

  protected readonly totals = computed<Totals>(() => {
    const list = this.recurrents();
    const invoiced = list.reduce((sum, r) => sum + (r.invoiced ?? 0), 0);
    const paid = list.reduce((sum, r) => sum + (r.paid ?? 0), 0);
    const credit = list.reduce((sum, r) => sum + (r.credit ?? 0), 0);
    return { invoiced, paid, debt: Math.max(0, invoiced - paid), credit };
  });

  protected isOpen(id: number): boolean {
    return this.openIds().has(id);
  }

  protected toggle(id: number): void {
    this.openIds.update((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  protected aggregateStatus(recurrent: ClientRecurrent): AggregateStatus {
    const invoiced = recurrent.invoiced ?? 0;
    const paid = recurrent.paid ?? 0;
    if (invoiced <= 0) {
      return { label: 'Em espera', tone: 'warning' };
    }
    if (paid >= invoiced) {
      return { label: 'Pago', tone: 'success' };
    }
    if (paid > 0) {
      return { label: 'Parcial', tone: 'warning' };
    }
    return { label: 'Não pago', tone: 'danger' };
  }

  protected segmentTone(status: number | null): 'ok' | 'bad' | 'wait' {
    if (status === PAID_STATUS) return 'ok';
    if (status === UNPAID_STATUS) return 'bad';
    return 'wait';
  }
}
