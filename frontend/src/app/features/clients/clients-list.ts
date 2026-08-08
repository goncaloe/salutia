import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { ClientsService } from '../../services/clients-service';
import {
  CLIENT_STATUS_FILTER_OPTIONS,
  ClientStatusBadgeVariantPipe,
  ClientStatusLabelPipe,
} from '../../shared/client-status';
import { Skeleton } from '../../shared/ui/skeleton';
import { StatusChip } from '../../shared/ui/status-chip';

@Component({
  selector: 'app-clients-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatCheckboxModule,
    MatTableModule,
    MatPaginatorModule,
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

  protected onPage(event: PageEvent): void {
    this.clientsService.currentPage.set(event.pageIndex + 1);
    this.clientsService.pageSize.set(event.pageSize);
  }
}
