import { Pipe, PipeTransform } from '@angular/core';

// Códigos dados pelo backend (client_payments.error): 0 No Error, 1 Timeout, 2 No Funds,
// 3 Revogation, 4 Other.
export const PAYMENT_ERROR_LABELS: Record<number, string> = {
  0: 'Sem erro',
  1: 'Timeout',
  2: 'Ins. Fundos',
  3: 'Revogação',
  4: 'Outro',
};

const UNKNOWN_LABEL = 'Desconhecido';

export function paymentErrorLabel(error: number | null | undefined): string {
  return (error != null && PAYMENT_ERROR_LABELS[error]) || UNKNOWN_LABEL;
}

@Pipe({ name: 'paymentErrorLabel' })
export class PaymentErrorLabelPipe implements PipeTransform {
  transform(error: number | null | undefined): string {
    return paymentErrorLabel(error);
  }
}
