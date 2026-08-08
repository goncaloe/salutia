import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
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
    MatMenuModule,
    MatCheckboxModule,
    MatTableModule,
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
  protected readonly pageSize = this.clientsService.pageSize;
  protected readonly searchTerm = this.clientsService.searchTerm;
  protected readonly statusFilter = this.clientsService.statusFilter;
  protected readonly statusFilterOptions = CLIENT_STATUS_FILTER_OPTIONS;

  protected readonly displayedColumns = [
    'contractNumber',
    'name',
    'nif',
    'card',
    'dependents',
    'cardSent',
    'status',
  ];

  protected contractNumber(id: number): string {
    return `N-${id}`;
  }

  protected onSearchInput(event: Event): void {
    this.clientsService.searchTerm.set((event.target as HTMLInputElement).value);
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
