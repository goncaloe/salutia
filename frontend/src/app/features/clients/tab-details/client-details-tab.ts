import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ClientDetail, ClientPerson, ClientsService } from '../../../services/clients-service';
import { BlockedButton } from '../../../shared/ui/blocked-button';
import { Skeleton } from '../../../shared/ui/skeleton';
import { AddBeneficiaryDialog } from './add-beneficiary-dialog';
import { Beneficiary, BeneficiaryItem } from './beneficiary-item';
import { EditAddressDialog } from './edit-address-dialog';
import { EditBankDialog } from './edit-bank-dialog';
import { EditContractDialog } from './edit-contract-dialog';
import { EditNotesDialog } from './edit-notes-dialog';

function toBeneficiary(p: ClientPerson): Beneficiary {
  return {
    id: p.id,
    name: p.name ?? '-',
    isMain: p.main,
    cardNumber: p.cardNumber ?? '-',
    gender: p.gender,
    birthDate: p.birthDate,
    email: p.email,
    phone: p.phone ?? '-',
    idCard: p.identNumber ?? '-',
    nif: p.nif ?? '-',
    active: p.status === 1,
    paying: p.paying,
  };
}

@Component({
  selector: 'app-client-details-tab',
  imports: [CurrencyPipe, DatePipe, BlockedButton, Skeleton, BeneficiaryItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-details-tab.html',
  styleUrl: './client-details-tab.scss',
})
export class ClientDetailsTab {
  private readonly clientsService = inject(ClientsService);
  private readonly matDialog = inject(MatDialog);

  protected readonly client = this.clientsService.client;
  protected readonly isLoading = this.clientsService.isClientLoading;
  protected readonly error = this.clientsService.clientError;

  protected readonly beneficiaryItems = computed(() =>
    (this.client()?.persons ?? []).map((person) => ({
      person,
      beneficiary: toBeneficiary(person),
    })),
  );

  protected openAddBeneficiary(clientId: number): void {
    this.matDialog.open(AddBeneficiaryDialog, {
      data: { clientId },
      width: '700px',
      maxWidth: '90vw',
    });
  }

  protected openEditContract(client: ClientDetail): void {
    this.matDialog.open(EditContractDialog, {
      data: { client },
      width: '560px',
      maxWidth: '90vw',
    });
  }

  protected openEditNotes(client: ClientDetail): void {
    this.matDialog.open(EditNotesDialog, {
      data: { client },
      width: '600px',
      maxWidth: '90vw',
    });
  }

  protected openEditAddress(client: ClientDetail): void {
    this.matDialog.open(EditAddressDialog, {
      data: { client },
      width: '560px',
      maxWidth: '90vw',
    });
  }

  protected openEditBank(client: ClientDetail): void {
    this.matDialog.open(EditBankDialog, {
      data: { client },
      width: '480px',
      maxWidth: '90vw',
    });
  }
}
