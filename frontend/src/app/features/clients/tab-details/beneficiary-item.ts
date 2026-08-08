import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ClientPerson } from '../../../services/clients-service';
import { age } from '../../../shared/age';
import { genderLabel } from '../../../shared/gender-label';
import { Icon } from '../../../shared/ui/icon';
import { EditBeneficiaryDialog } from './edit-beneficiary-dialog';

export interface Beneficiary {
  id: number;
  name: string;
  isMain: boolean;
  cardNumber: string;
  gender: string | null;
  birthDate: string | null;
  email: string | null;
  phone: string;
  idCard: string;
  nif: string;
  active: boolean;
  paying: boolean;
}

@Component({
  selector: 'app-beneficiary-item',
  imports: [Icon],
  providers: [DatePipe],
  host: { class: 'bitem' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './beneficiary-item.html',
  styleUrl: './beneficiary-item.scss',
})
export class BeneficiaryItem {
  private readonly matDialog = inject(MatDialog);
  private readonly datePipe = inject(DatePipe);

  readonly beneficiary = input.required<Beneficiary>();
  readonly person = input.required<ClientPerson>();
  readonly clientId = input.required<number>();

  protected readonly metaText = computed(() => {
    const b = this.beneficiary();
    const parts: string[] = [];
    const gender = genderLabel(b.gender);
    if (gender) parts.push(gender);
    if (b.birthDate) {
      const formatted = this.datePipe.transform(b.birthDate, 'dd/MM/yyyy');
      const years = age(b.birthDate);
      parts.push(formatted + (years != null ? ` (${years} anos)` : ''));
    }
    return parts.join(' · ');
  });

  protected openEdit(): void {
    this.matDialog.open(EditBeneficiaryDialog, {
      data: { clientId: this.clientId(), person: this.person() },
      width: '700px',
      maxWidth: '90vw',
    });
  }
}
