import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideFileText, lucideIdCard, lucideMail, lucideMapPin, lucidePhone } from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';

import { ClientPerson } from '../../../services/clients-service';
import { GenderLabelPipe } from '../../../shared/gender-label';
import { EditBeneficiaryDialog } from './edit-beneficiary-dialog';

export interface Beneficiary {
	id: number;
	name: string;
	relationship: string;
	cardNumber: string;
	initials: string;
	avatarClass: string;
	gender: string | null;
	birthDate: string | null;
	email: string | null;
	phone: string;
	idCard: string;
	nif: string;
	street: string | null;
	house: string | null;
	zipcode: string | null;
	city: string | null;
	active: boolean;
}

@Component({
	selector: 'app-beneficiary-item',
	imports: [HlmAvatarImports, HlmBadgeImports, NgIcon, DatePipe, GenderLabelPipe, EditBeneficiaryDialog],
	providers: [provideIcons({ lucideCircleCheck, lucideFileText, lucideIdCard, lucideMail, lucideMapPin, lucidePhone })],
	host: { class: 'block' },
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './beneficiary-item.html',
})
export class BeneficiaryItem {
	readonly beneficiary = input.required<Beneficiary>();
	readonly person = input.required<ClientPerson>();
	readonly clientId = input.required<number>();
}
