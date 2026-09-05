import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ClientPayment, ClientRecurrent } from '../../../services/recurrents-service';
import { PaymentBadgePipe } from '../../../shared/payment-badge';
import { PaymentMethodLabelPipe } from '../../../shared/payment-method';
import { RecurrentIntervalLabelPipe } from '../../../shared/recurrent-interval';
import { BlockedButton } from '../../../shared/ui/blocked-button';
import { StatusChip } from '../../../shared/ui/status-chip';

const PAID_STATUS = 2;

type BarTone = 'ok' | 'warn' | 'mute';

/**
 * A - Conta corrente densa. Leitura fiel de docs/screenshots/conta_corrente.png no design
 * system do projecto: uma linha por recorrente, parcelas embutidas na própria célula.
 * Affordance primária: varrer muitas linhas de uma vez.
 */
@Component({
  selector: 'app-prototype-variant-a-ledger',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    PaymentBadgePipe,
    PaymentMethodLabelPipe,
    RecurrentIntervalLabelPipe,
    BlockedButton,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './prototype-variant-a-ledger.html',
  styleUrl: './prototype-variant-a-ledger.scss',
})
export class PrototypeVariantALedger {
  readonly recurrents = input.required<ClientRecurrent[]>();

  protected paidPercent(recurrent: ClientRecurrent): number {
    const invoiced = recurrent.invoiced ?? 0;
    if (invoiced <= 0) {
      return 0;
    }
    return Math.min(100, Math.round(((recurrent.paid ?? 0) / invoiced) * 100));
  }

  protected barTone(percent: number): BarTone {
    if (percent >= 100) return 'ok';
    if (percent > 0) return 'warn';
    return 'mute';
  }

  protected isDimmed(payment: ClientPayment): boolean {
    return payment.status !== PAID_STATUS;
  }
}
