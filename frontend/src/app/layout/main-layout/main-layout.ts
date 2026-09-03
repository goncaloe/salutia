import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

import { mediaBelow } from '../../../styles/breakpoints';
import { AppSidebar } from '../sidebar/app-sidebar';
import { SiteHeader } from '../header/site-header';

@Component({
  selector: 'app-main-layout',
  imports: [MatSidenavModule, SiteHeader, AppSidebar, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  host: { class: 'block' },
})
export class MainLayout {
  private readonly breakpointObserver = inject(BreakpointObserver);

  // Abaixo do limiar md a navegacao lateral passa a sobreposicao. E o mesmo limiar, medido na
  // janela, que a trilha usa em site-header.scss - o conjunto unico vive em
  // src/styles/_breakpoints.scss (CSS) e src/styles/breakpoints.ts (este consumidor).
  protected readonly isNarrow = toSignal(
    this.breakpointObserver.observe(mediaBelow('md')).pipe(map((result) => result.matches)),
    { initialValue: false },
  );
}
