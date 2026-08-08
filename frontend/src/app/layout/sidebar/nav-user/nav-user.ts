import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

import { Avatar } from '../../../shared/ui/avatar';

@Component({
  selector: 'app-nav-user',
  imports: [Avatar, MatMenuModule, MatIconModule, MatDividerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-user.html',
  styleUrl: './nav-user.scss',
})
export class NavUser {
  public readonly user = input.required<{
    name: string;
    email: string;
  }>();

  protected readonly _initials = computed(() =>
    this.user()
      .name.split(' ')
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );
}
