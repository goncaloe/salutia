import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
	selector: 'app-clients-page',
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './clients-page.html',
})
export class ClientsPage {}
