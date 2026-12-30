import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import type { CardAccount } from '@src/app/core/entities/card-account.ts';
import { CreditLine } from '@src/app/core/entities/credit-line.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import type { CreditCardRow } from '@src/app/shared/organisms/credit-card-list/credit-card-list.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

const toRow = ({ card, used, available }: CardAccount): CreditCardRow => ({
  id: card.id,
  name: card.name,
  network: card.network,
  last4: card.last4,
  cutoffDay: card.cutoffDay,
  dueDay: card.dueDay,
  used: used.format(),
  available: available.format(),
});

/**
 * What the credit cards view shows: one row per card, in the order registered, and the totals. The
 * balances are derived: the manual balance plus what the purchases in installments still owe.
 */
@Injectable()
export class CreditCardsViewModel {
  readonly form = inject(CreditCardFormViewModel);
  private readonly navigation = inject(NativeNavigation);
  private readonly service = inject(CreditCardService);
  private readonly purchases = inject(CardPurchaseService);
  private readonly generation = inject(DatabaseGeneration);

  /** The bell shows its dot. */
  readonly hasUnread = inject(NotificationService).hasUnread;
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  private readonly accounts = signal<readonly CardAccount[]>([]);
  private readonly line = computed(() => CreditLine.of(this.accounts()));

  readonly rows = computed<readonly CreditCardRow[]>(() => this.accounts().map(toRow));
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
      this.purchases.revision();
      this.generation.value();
      untracked(() => void this.load());
    });
  }

  /** Pushes the detail of a card over the tabs. */
  open(id: string): void {
    void this.navigation.push(['/tarjeta', id]);
  }

  /** Pushes the notifications over the tabs. */
  openNotifications(): void {
    void this.navigation.push(['/notificaciones']);
  }

  private async load(): Promise<void> {
    const read = ++this.reads;
    const accounts = await this.service.accounts();
    if (read !== this.reads) return;

    if (accounts.isOk) this.accounts.set(accounts.data);
    this.status.set(accounts.isOk ? 'ready' : 'error');
  }
}
