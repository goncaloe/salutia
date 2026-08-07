import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';

import { ClientStatusTone } from '../client-status';

@Component({
	selector: 'app-status-chip',
	imports: [MatChipsModule],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<mat-chip-set>
			<mat-chip [class]="'tone-' + tone()" [disableRipple]="true">
				<ng-content />
			</mat-chip>
		</mat-chip-set>
	`,
	styles: `
		:host {
			display: inline-flex;
		}

		mat-chip-set {
			display: inline-flex;
		}

		.tone-success {
			--mdc-chip-elevated-container-color: var(--mat-sys-tertiary-container);
			--mdc-chip-label-text-color: var(--mat-sys-on-tertiary-container);
		}

		.tone-warning {
			--mdc-chip-elevated-container-color: #fef3c7;
			--mdc-chip-label-text-color: #92400e;
		}

		.tone-danger {
			--mdc-chip-elevated-container-color: var(--mat-sys-error-container);
			--mdc-chip-label-text-color: var(--mat-sys-on-error-container);
		}

		.tone-neutral {
			--mdc-chip-elevated-container-color: var(--mat-sys-surface-variant);
			--mdc-chip-label-text-color: var(--mat-sys-on-surface-variant);
		}

		.tone-primary {
			--mdc-chip-elevated-container-color: var(--mat-sys-primary-container);
			--mdc-chip-label-text-color: var(--mat-sys-on-primary-container);
		}
	`,
})
export class StatusChip {
	readonly tone = input.required<ClientStatusTone>();
}
