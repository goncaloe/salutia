import { Pipe, PipeTransform } from '@angular/core';
import { type BadgeVariants } from '@spartan-ng/helm/badge';

export const CLIENT_STATUS_LABELS: Record<number, string> = {
	0: 'Cancelado',
	1: 'Activo',
	2: 'Espera Validação',
};

export const CLIENT_STATUS_BADGE_VARIANTS: Record<number, BadgeVariants['variant']> = {
	1: 'success',
	0: 'destructive',
	2: 'warning',
};

const UNKNOWN_LABEL = 'Desconhecido';
const UNKNOWN_BADGE_VARIANT: BadgeVariants['variant'] = 'secondary';

export const CLIENT_STATUS_FILTER_OPTIONS: number[] = [1, 2, 0];

export function clientStatusLabel(status: number | null | undefined): string {
	return (status != null && CLIENT_STATUS_LABELS[status]) || UNKNOWN_LABEL;
}

export function clientStatusBadgeVariant(status: number | null | undefined): BadgeVariants['variant'] {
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
	transform(status: number | null | undefined): BadgeVariants['variant'] {
		return clientStatusBadgeVariant(status);
	}
}
