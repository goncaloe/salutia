import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideActivity } from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { sidebarData } from './sidebar-data';
import { NavMain } from './nav-main/nav-main';
import { NavUser } from './nav-user/nav-user';

@Component({
	selector: 'app-sidebar',
	imports: [HlmSidebarImports, NgIcon, NavMain, NavUser],
	providers: [provideIcons({ lucideActivity })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './app-sidebar.html',
})
export class AppSidebar {
	public readonly data = sidebarData;
}
