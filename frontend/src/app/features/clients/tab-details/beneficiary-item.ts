import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
	lucideCircleCheck,
	lucideFileText,
	lucideIdCard,
	lucideMail,
	lucideMapPin,
	lucidePencil,
	lucidePhone,
} from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';

export interface Beneficiary {
	id: number;
	name: string;
	relationship: string;
	number: string;
	initials: string;
	avatarClass: string;
	bio: string;
	email: string | null;
	phone: string;
	idCard: string;
	nif: string;
	address: string;
	active: boolean;
}

@Component({
	selector: 'app-beneficiary-item',
	imports: [HlmAvatarImports, HlmBadgeImports, HlmButtonImports, NgIcon],
	providers: [
		provideIcons({ lucideCircleCheck, lucideFileText, lucideIdCard, lucideMail, lucideMapPin, lucidePencil, lucidePhone }),
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './beneficiary-item.html',
})
export class BeneficiaryItem {
	readonly beneficiary = input.required<Beneficiary>();
}
