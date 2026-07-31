import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayoutDashboard, lucideSettings, lucideUserCog, lucideUsers } from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

@Component({
	selector: 'app-nav-main',
	imports: [HlmSidebarImports, NgIcon, RouterLink, RouterLinkActive],
	providers: [provideIcons({ lucideLayoutDashboard, lucideUsers, lucideUserCog, lucideSettings })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './nav-main.html',
})
export class NavMain {
	public readonly items = input.required<
		{
			title: string;
			url: string;
			icon: string;
		}[]
	>();
}
