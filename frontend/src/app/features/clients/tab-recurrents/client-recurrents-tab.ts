import { toSignal } from '@angular/core/rxjs-interop';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RecurrentsService } from '../../../services/recurrents-service';
import { Icon } from '../../../shared/ui/icon';
import { PrototypeSwitcher } from '../../../shared/ui/prototype-switcher';
import { Skeleton } from '../../../shared/ui/skeleton';
import { PrototypeVariantALedger } from './prototype-variant-a-ledger';
import { PrototypeVariantBSummary } from './prototype-variant-b-summary';
import { PrototypeVariantCTimeline } from './prototype-variant-c-timeline';

const VARIANTS = ['A', 'B', 'C'] as const;
type Variant = (typeof VARIANTS)[number];
const DEFAULT_VARIANT: Variant = 'A';

/**
 * Separador Recorrentes em avaliação de design: três protótipos estruturalmente diferentes,
 * comutáveis por `?variant=`, montados sobre os mesmos dados reais. O fetch (via
 * RecurrentsService) e a cadeia de estados (loading/erro/vazio) são código de produção normal;
 * só a escolha de variante abaixo é descartável. Ver docs/screenshots/conta_corrente.png para a
 * referência visual e AGENTS.md (secção Estado) para o registo desta decisão.
 */
@Component({
  selector: 'app-client-recurrents-tab',
  imports: [
    Icon,
    Skeleton,
    PrototypeSwitcher,
    PrototypeVariantALedger,
    PrototypeVariantBSummary,
    PrototypeVariantCTimeline,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-recurrents-tab.html',
  styleUrl: './client-recurrents-tab.scss',
})
export class ClientRecurrentsTab {
  private readonly route = inject(ActivatedRoute);
  private readonly recurrentsService = inject(RecurrentsService);

  protected readonly variantOptions = [...VARIANTS];

  // O clientId vive no parent route (clients/:id); esta rota (recurrents) não declara params
  // próprios. queryParamMap é observado (não snapshot): o componente não é recriado quando o
  // switcher só troca ?variant=, por isso a leitura tem de reagir à mudança.
  private readonly queryParamMap = toSignal(this.route.queryParamMap, { requireSync: true });

  protected readonly variant = computed<Variant>(() => {
    const raw = this.queryParamMap().get('variant') ?? '';
    return (VARIANTS as readonly string[]).includes(raw) ? (raw as Variant) : DEFAULT_VARIANT;
  });

  protected readonly recurrents = this.recurrentsService.recurrents;
  protected readonly isLoading = this.recurrentsService.isLoading;
  protected readonly error = this.recurrentsService.error;

  constructor() {
    const clientId = Number(this.route.parent?.snapshot.paramMap.get('id'));
    this.recurrentsService.selectedClientId.set(clientId);
  }
}
