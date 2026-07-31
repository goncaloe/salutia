import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AppSidebar } from '../sidebar/app-sidebar';
import { SiteHeader } from '../header/site-header';

@Component({
	selector: 'app-main-layout',
	imports: [HlmSidebarImports, SiteHeader, AppSidebar, RouterOutlet],
	encapsulation: ViewEncapsulation.None,
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: {
		class: 'block [--header-height:--spacing(14)]',
	},
	templateUrl: './main-layout.html',
})
export class MainLayout {}
