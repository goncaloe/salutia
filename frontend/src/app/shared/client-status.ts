import { Pipe, PipeTransform } from '@angular/core';

export const CLIENT_STATUS_LABELS: Record<number, string> = {
	0: 'Cancelado',
	1: 'Activo',
	2: 'Espera Validação',
};

export const CLIENT_STATUS_BADGE_CLASSES: Record<number, string> = {
	1: 'bg-emerald-100 text-emerald-700',
	0: 'bg-red-100 text-red-700',
	2: 'bg-gray-100 text-gray-700',
};

const UNKNOWN_LABEL = 'Desconhecido';
const UNKNOWN_BADGE_CLASS = 'bg-gray-100 text-gray-700';

export const CLIENT_STATUS_FILTER_OPTIONS: number[] = [1, 2, 0];

export function clientStatusLabel(status: number | null | undefined): string {
	return (status != null && CLIENT_STATUS_LABELS[status]) || UNKNOWN_LABEL;
}

export function clientStatusBadgeClass(status: number | null | undefined): string {
	return (status != null && CLIENT_STATUS_BADGE_CLASSES[status]) || UNKNOWN_BADGE_CLASS;
}

@Pipe({ name: 'clientStatusLabel' })
export class ClientStatusLabelPipe implements PipeTransform {
	transform(status: number | null | undefined): string {
		return clientStatusLabel(status);
	}
}

@Pipe({ name: 'clientStatusBadgeClass' })
export class ClientStatusBadgeClassPipe implements PipeTransform {
	transform(status: number | null | undefined): string {
		return clientStatusBadgeClass(status);
	}
}
