import { Pipe, PipeTransform } from '@angular/core';

import { ClientStatusTone } from './client-status';
import { paymentErrorLabel } from './payment-error';
import { PAYMENT_STATUS_UNPAID, paymentStatusLabel, paymentStatusTone } from './payment-status';

export interface PaymentBadge {
  label: string;
  tone: ClientStatusTone;
}

interface PaymentStatusAndError {
  status: number | null | undefined;
  error: number | null | undefined;
}

const NO_ERROR = 0;

/**
 * Regra do ecrã de referência: uma parcela não paga com erro conhecido mostra o erro
 * ("Ins. Fundos"), não o estado genérico ("Não pago") - é o erro que explica a falha.
 */
export function paymentBadge(payment: PaymentStatusAndError): PaymentBadge {
  const hasKnownError =
    payment.status === PAYMENT_STATUS_UNPAID && payment.error != null && payment.error !== NO_ERROR;

  return hasKnownError
    ? { label: paymentErrorLabel(payment.error), tone: 'danger' }
    : { label: paymentStatusLabel(payment.status), tone: paymentStatusTone(payment.status) };
}

@Pipe({ name: 'paymentBadge' })
export class PaymentBadgePipe implements PipeTransform {
  transform(payment: PaymentStatusAndError): PaymentBadge {
    return paymentBadge(payment);
  }
}
