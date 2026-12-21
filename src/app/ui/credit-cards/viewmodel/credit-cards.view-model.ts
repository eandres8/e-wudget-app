import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { CreditLine } from '@src/app/core/entities/credit-line.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import type { CreditCardRow } from '@src/app/shared/organisms/credit-card-list/credit-card-list.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

const toRow = (card: CreditCard): CreditCardRow => ({
  id: card.id,
  name: card.name,
  network: card.network,
  last4: card.last4,
  cutoffDay: card.cutoffDay,
  dueDay: card.dueDay,
  used: card.used.format(),
  available: card.available.format(),
});

/** What the credit cards view shows: one row per card, in the order registered, and the totals. */
@Injectable()
export class CreditCardsViewModel {
  readonly form = inject(CreditCardFormViewModel);
  private readonly service = inject(CreditCardService);
  private readonly generation = inject(DatabaseGeneration);

  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  private readonly cards = signal<readonly CreditCard[]>([]);
  private readonly line = computed(() => CreditLine.of(this.cards()));

  readonly rows = computed<readonly CreditCardRow[]>(() => this.cards().map(toRow));
  readonly usedTotal = computed(() => this.line().used.format());
  readonly availableTotal = computed(() => this.line().available.format());
  readonly limitTotal = computed(() => this.line().limit.format());
  readonly usagePercent = computed(() => this.line().usagePercent);
  readonly countLabel = computed(() => {
    const count = this.line().count;
    return `${count} ${count === 1 ? 'tarjeta' : 'tarjetas'}`;
  });

  /** Only the answer to the latest read is kept. */
  private reads = 0;

  constructor() {
    effect(() => {
      this.service.revision();
      this.generation.value();
      untracked(() => void this.load());
    });
  }

  private async load(): Promise<void> {
    const read = ++this.reads;
    const cards = await this.service.cards();
    if (read !== this.reads) return;

    if (cards.isOk) this.cards.set(cards.data);
    this.status.set(cards.isOk ? 'ready' : 'error');
  }
}
