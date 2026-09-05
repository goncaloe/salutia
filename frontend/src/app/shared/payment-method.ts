import { Pipe, PipeTransform } from '@angular/core';

// Códigos dados pelo backend (client_payments.method): DD Débito Direto, MB Multibanco,
// MBWAY MB WAY, TPA TPA.
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  DD: 'Débito Direto',
  MB: 'Multibanco',
  MBWAY: 'MB WAY',
  TPA: 'TPA',
};

const UNKNOWN_LABEL = 'Desconhecido';

export function paymentMethodLabel(method: string | null | undefined): string {
  return (method != null && PAYMENT_METHOD_LABELS[method]) || UNKNOWN_LABEL;
}

@Pipe({ name: 'paymentMethodLabel' })
export class PaymentMethodLabelPipe implements PipeTransform {
  transform(method: string | null | undefined): string {
    return paymentMethodLabel(method);
  }
}
