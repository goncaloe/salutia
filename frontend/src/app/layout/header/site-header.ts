import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatDividerModule } from '@angular/material/divider';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'app-site-header',
  imports: [MatDividerModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  host: { class: 'block' },
})
export class SiteHeader {
  private readonly _router = inject(Router);

  readonly toggleSidenav = output<void>();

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
