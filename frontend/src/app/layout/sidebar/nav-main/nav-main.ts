import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { Icon, IconName } from '../../../shared/ui/icon';

@Component({
  selector: 'app-nav-main',
  imports: [RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-main.html',
  styleUrl: './nav-main.scss',
})
export class NavMain {
  public readonly items = input.required<{ title: string; url: string; icon: IconName }[]>();
}
