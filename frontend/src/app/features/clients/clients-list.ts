import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ClientsService } from '../../services/clients-service';
import {
  CLIENT_STATUS_FILTER_OPTIONS,
  ClientStatusBadgeVariantPipe,
  ClientStatusLabelPipe,
} from '../../shared/client-status';
import { Icon } from '../../shared/ui/icon';
import { Pager } from '../../shared/ui/pager';
import { Skeleton } from '../../shared/ui/skeleton';
import { StatusChip } from '../../shared/ui/status-chip';

@Component({
  selector: 'app-clients-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    CdkTrapFocus,
    Icon,
    Pager,
    Skeleton,
    StatusChip,
    ClientStatusLabelPipe,
    ClientStatusBadgeVariantPipe,
  ],
  templateUrl: './clients-list.html',
  styleUrl: './clients-list.scss',
})
export class ClientsList {
  private readonly clientsService = inject(ClientsService);

  protected readonly clients = this.clientsService.clients;
  protected readonly isLoading = this.clientsService.isLoading;
  protected readonly error = this.clientsService.error;
  protected readonly totalItems = this.clientsService.totalItems;
  protected readonly currentPage = this.clientsService.currentPage;
  protected readonly searchTerm = this.clientsService.searchTerm;
  protected readonly statusFilter = this.clientsService.statusFilter;
  protected readonly statusFilterOptions = CLIENT_STATUS_FILTER_OPTIONS;
  protected readonly isStatusMenuOpen = signal(false);

  protected readonly resultsLabel = computed(() => {
    const n = this.totalItems();
    return `${n} ${n === 1 ? 'resultado' : 'resultados'}`;
  });

  protected readonly statusMenuPositions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
  ];

  protected contractNumber(id: number): string {
    return `N-${id}`;
  }

  protected onSearchInput(event: Event): void {
    this.clientsService.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected toggleStatusMenu(): void {
    this.isStatusMenuOpen.update((open) => !open);
  }

  protected closeStatusMenu(): void {
    this.isStatusMenuOpen.set(false);
  }

  protected isStatusSelected(code: number): boolean {
    return this.statusFilter().includes(code);
  }

  protected toggleStatus(code: number): void {
    const current = this.statusFilter();
    this.clientsService.statusFilter.set(
      current.includes(code) ? current.filter((c) => c !== code) : [...current, code],
    );
  }
}
