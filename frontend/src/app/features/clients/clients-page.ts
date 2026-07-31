import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ClientsList } from './clients-list';

@Component({
	selector: 'app-clients-page',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [ClientsList],
	templateUrl: './clients-page.html',
})
export class ClientsPage {}
