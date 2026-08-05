import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
	selector: 'app-detail-row',
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div class="grid grid-cols-[180px_1fr] items-center px-4 py-1.5 text-sm">
			<span class="text-muted-foreground">{{ label() }}</span>
			<span class="font-medium"><ng-content /></span>
		</div>
	`,
})
export class DetailRow {
	readonly label = input.required<string>();
}
