import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ClientPayment, ClientRecurrent, RecurrentsService } from '../../../services/recurrents-service';
import { PaymentBadgePipe } from '../../../shared/payment-badge';
import { PaymentMethodLabelPipe } from '../../../shared/payment-method';
import { PAYMENT_STATUS_PAID } from '../../../shared/payment-status';
import { RecurrentIntervalLabelPipe } from '../../../shared/recurrent-interval';
import { BlockedButton } from '../../../shared/ui/blocked-button';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { StatusChip } from '../../../shared/ui/status-chip';

type BarTone = 'ok' | 'warn' | 'mute';

/**
 * Separador Recorrentes: a conta corrente do contrato, uma linha por recorrente com as
 * parcelas de cobrança embutidas na própria célula. Segue docs/screenshots/conta_corrente.png.
 */
@Component({
  selector: 'app-client-recurrents-tab',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    PaymentBadgePipe,
    PaymentMethodLabelPipe,
    RecurrentIntervalLabelPipe,
    BlockedButton,
    Icon,
    Skeleton,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-recurrents-tab.html',
  styleUrl: './client-recurrents-tab.scss',
})
export class ClientRecurrentsTab {
  private readonly route = inject(ActivatedRoute);
  private readonly recurrentsService = inject(RecurrentsService);

  protected readonly recurrents = this.recurrentsService.recurrents;
  protected readonly isLoading = this.recurrentsService.isLoading;
  protected readonly error = this.recurrentsService.error;

  constructor() {
    // O clientId vive no parent route (clients/:id); esta rota (recurrents) não declara params
    // próprios.
    const clientId = Number(this.route.parent?.snapshot.paramMap.get('id'));
    this.recurrentsService.selectedClientId.set(clientId);
  }

  // A percentagem mede o que já foi cobrado, por isso divide pelo facturado e não pelo total:
  // uma recorrente ainda por facturar não está "0% paga", não tem nada a pagar.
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
    return payment.status !== PAYMENT_STATUS_PAID;
  }
}
