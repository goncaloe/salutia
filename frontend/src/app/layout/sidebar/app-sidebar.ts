import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { sidebarData } from './sidebar-data';
import { NavMain } from './nav-main/nav-main';
import { NavUser } from './nav-user/nav-user';

@Component({
  selector: 'app-sidebar',
  imports: [MatIconModule, NavMain, NavUser],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-sidebar.html',
  styleUrl: './app-sidebar.scss',
})
export class AppSidebar {
  public readonly data = sidebarData;
}
