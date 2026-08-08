import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-nav-main',
  imports: [MatListModule, MatIconModule, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-main.html',
  styleUrl: './nav-main.scss',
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
