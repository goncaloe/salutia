import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { ClientsService } from '../../services/clients-service';
import { initials } from '../../shared/initials';
import { ClientStatusBadgeVariantPipe, ClientStatusLabelPipe } from '../../shared/client-status';
import { Avatar } from '../../shared/ui/avatar';
import { BlockedButton } from '../../shared/ui/blocked-button';
import { Icon } from '../../shared/ui/icon';
import { StatusChip } from '../../shared/ui/status-chip';
import { ChangeCardDialog } from './tab-details/change-card-dialog';
import { EditContractDialog } from './tab-details/edit-contract-dialog';

@Component({
  selector: 'app-client-view',
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    DatePipe,
    ClientStatusLabelPipe,
    ClientStatusBadgeVariantPipe,
    Avatar,
    BlockedButton,
    Icon,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-view.html',
  styleUrl: './client-view.scss',
})
export class ClientView {
  private readonly route = inject(ActivatedRoute);
  private readonly clientsService = inject(ClientsService);
  private readonly matDialog = inject(MatDialog);

  protected readonly clientId = Number(this.route.snapshot.paramMap.get('id'));
  protected readonly client = this.clientsService.client;
  protected readonly isLoading = this.clientsService.isClientLoading;

  protected readonly mainPerson = computed(
    () => this.client()?.persons.find((p) => p.main) ?? null,
  );
  protected readonly mainPersonName = computed(() => this.mainPerson()?.name ?? null);
  protected readonly headerInitials = computed(() => initials(this.mainPersonName()));

  protected readonly tabs = [
    { path: 'details', label: 'Detalhes' },
    { path: 'recurrents', label: 'Recorrentes' },
    { path: 'documents', label: 'Documentos' },
    { path: 'history', label: 'Histórico' },
  ];

  constructor() {
    this.clientsService.selectedClientId.set(this.clientId);
  }

  protected openEditContract(): void {
    const client = this.client();
    if (!client) return;
    this.matDialog.open(EditContractDialog, {
      data: { client },
      width: '560px',
      maxWidth: '90vw',
    });
  }

  protected openChangeCard(): void {
    const client = this.client();
    if (!client) return;
    this.matDialog.open(ChangeCardDialog, {
      data: { client },
      width: '520px',
      maxWidth: '90vw',
    });
  }
}
