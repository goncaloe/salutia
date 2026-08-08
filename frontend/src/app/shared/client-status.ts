import { Pipe, PipeTransform } from '@angular/core';

export type ClientStatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'primary';

export const CLIENT_STATUS_LABELS: Record<number, string> = {
  0: 'Cancelado',
  1: 'Activo',
  2: 'Espera Validação',
};

export const CLIENT_STATUS_BADGE_VARIANTS: Record<number, ClientStatusTone> = {
  1: 'success',
  0: 'danger',
  2: 'warning',
};

const UNKNOWN_LABEL = 'Desconhecido';
const UNKNOWN_BADGE_VARIANT: ClientStatusTone = 'neutral';

export const CLIENT_STATUS_FILTER_OPTIONS: number[] = [1, 2, 0];

export function clientStatusLabel(status: number | null | undefined): string {
  return (status != null && CLIENT_STATUS_LABELS[status]) || UNKNOWN_LABEL;
}

export function clientStatusBadgeVariant(status: number | null | undefined): ClientStatusTone {
  return (status != null && CLIENT_STATUS_BADGE_VARIANTS[status]) || UNKNOWN_BADGE_VARIANT;
}

@Pipe({ name: 'clientStatusLabel' })
export class ClientStatusLabelPipe implements PipeTransform {
  transform(status: number | null | undefined): string {
    return clientStatusLabel(status);
  }
}

@Pipe({ name: 'clientStatusBadgeVariant' })
export class ClientStatusBadgeVariantPipe implements PipeTransform {
  transform(status: number | null | undefined): ClientStatusTone {
    return clientStatusBadgeVariant(status);
  }
}
