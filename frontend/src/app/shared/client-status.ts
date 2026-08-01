import { Pipe, PipeTransform } from '@angular/core';

export type ClientStatus = 'CANCELED' | 'ACTIVE' | 'WAIT_VALIDATION' | 'UNKNOWN';

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
	CANCELED: 'Cancelado',
	ACTIVE: 'Activo',
	WAIT_VALIDATION: 'Espera Validação',
	UNKNOWN: 'Desconhecido',
};

export const CLIENT_STATUS_BADGE_CLASSES: Record<ClientStatus, string> = {
	ACTIVE: 'bg-emerald-100 text-emerald-700',
	CANCELED: 'bg-red-100 text-red-700',
	WAIT_VALIDATION: 'bg-gray-100 text-gray-700',
	UNKNOWN: 'bg-gray-100 text-gray-700',
};

export function clientStatusLabel(status: string | null | undefined): string {
	return (status && CLIENT_STATUS_LABELS[status as ClientStatus]) || CLIENT_STATUS_LABELS.UNKNOWN;
}

export function clientStatusBadgeClass(status: string | null | undefined): string {
	return (status && CLIENT_STATUS_BADGE_CLASSES[status as ClientStatus]) || CLIENT_STATUS_BADGE_CLASSES.UNKNOWN;
}

@Pipe({ name: 'clientStatusLabel' })
export class ClientStatusLabelPipe implements PipeTransform {
	transform(status: string | null | undefined): string {
		return clientStatusLabel(status);
	}
}

@Pipe({ name: 'clientStatusBadgeClass' })
export class ClientStatusBadgeClassPipe implements PipeTransform {
	transform(status: string | null | undefined): string {
		return clientStatusBadgeClass(status);
	}
}
