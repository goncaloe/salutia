import { Pipe, PipeTransform } from '@angular/core';

// Códigos dados pelo backend (client_recurrents.interval): M Mensal, A Anual. A coluna admite
// "3M" (Trimestral) no futuro.
export const RECURRENT_INTERVAL_LABELS: Record<string, string> = {
  M: 'Mensal',
  A: 'Anual',
};

const UNKNOWN_LABEL = 'Desconhecido';

export function recurrentIntervalLabel(interval: string | null | undefined): string {
  return (interval != null && RECURRENT_INTERVAL_LABELS[interval]) || UNKNOWN_LABEL;
}

@Pipe({ name: 'recurrentIntervalLabel' })
export class RecurrentIntervalLabelPipe implements PipeTransform {
  transform(interval: string | null | undefined): string {
    return recurrentIntervalLabel(interval);
  }
}
