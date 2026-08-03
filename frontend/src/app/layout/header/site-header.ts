import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { filter, map, startWith } from 'rxjs';

@Component({
	selector: 'app-site-header',
	imports: [HlmSidebarImports, HlmSeparatorImports, HlmBreadcrumbImports, HlmInputGroupImports, NgIcon],
	providers: [provideIcons({ lucideSearch })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './site-header.html',
	host: { class: 'sticky top-0 z-50 block' },
})
export class SiteHeader {
	private readonly _router = inject(Router);

	protected readonly _breadcrumb = toSignal(
		this._router.events.pipe(
			filter((event) => event instanceof NavigationEnd),
			map(() => this._activeRouteBreadcrumb()),
			startWith(this._activeRouteBreadcrumb()),
		),
		{ initialValue: '' },
	);

	private _activeRouteBreadcrumb(): string {
		let route = this._router.routerState.snapshot.root;
		let breadcrumb = route.data['breadcrumb'] ?? '';
		while (route.firstChild) {
			route = route.firstChild;
			breadcrumb = route.data['breadcrumb'] ?? breadcrumb;
		}
		return breadcrumb;
	}
}
