import { Pipe, PipeTransform } from '@angular/core';

import { ClientStatusTone } from './client-status';

// Códigos dados pelo backend (client_payments.status): 1 Await, 2 Paid, 3 Unpaid.
export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  1: 'Em espera',
  2: 'Pago',
  3: 'Não pago',
};

export const PAYMENT_STATUS_PAID = 2;
export const PAYMENT_STATUS_UNPAID = 3;

export const PAYMENT_STATUS_TONES: Record<number, ClientStatusTone> = {
  1: 'warning',
  2: 'success',
  3: 'danger',
};

const UNKNOWN_LABEL = 'Desconhecido';
const UNKNOWN_TONE: ClientStatusTone = 'neutral';

export function paymentStatusLabel(status: number | null | undefined): string {
  return (status != null && PAYMENT_STATUS_LABELS[status]) || UNKNOWN_LABEL;
}

export function paymentStatusTone(status: number | null | undefined): ClientStatusTone {
  return (status != null && PAYMENT_STATUS_TONES[status]) || UNKNOWN_TONE;
}

@Pipe({ name: 'paymentStatusLabel' })
export class PaymentStatusLabelPipe implements PipeTransform {
  transform(status: number | null | undefined): string {
    return paymentStatusLabel(status);
  }
}

@Pipe({ name: 'paymentStatusTone' })
export class PaymentStatusTonePipe implements PipeTransform {
  transform(status: number | null | undefined): ClientStatusTone {
    return paymentStatusTone(status);
  }
}
