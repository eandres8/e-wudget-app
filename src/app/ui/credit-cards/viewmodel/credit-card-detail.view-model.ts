import { PlatformLocation } from '@angular/common';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NativeNavigation, type NativePlatformLocation } from '@ng-native/router';
import { CardAccount } from '@src/app/core/entities/card-account.ts';
import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { formatDate, monthAbbreviation, monthName, now } from '@src/app/core/utils/calendar.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';
import type { CardPurchaseRow } from '@src/app/shared/organisms/card-purchases-section/card-purchases-section.ts';
import type { CardSubscriptionRow } from '@src/app/shared/organisms/card-subscriptions-section/card-subscriptions-section.ts';
import type { ConfirmDetail } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';
import { CardPurchaseFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-purchase-form.view-model.ts';
import { CardSubscriptionFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-subscription-form.view-model.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

type Load = 'loading' | 'ready' | 'error';

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

const FREQUENCY_LABELS = { monthly: 'Mensual', yearly: 'Anual' } as const;

/** What the card detail shows and does: edit and delete the card, and its purchases and subscriptions. */
@Injectable()
export class CreditCardDetailViewModel {
  readonly form = inject(CreditCardFormViewModel);
  readonly purchaseForm = inject(CardPurchaseFormViewModel);
  readonly subscriptionForm = inject(CardSubscriptionFormViewModel);

  private readonly cards = inject(CreditCardService);
  private readonly purchaseService = inject(CardPurchaseService);
  private readonly subscriptionService = inject(CardSubscriptionService);
  private readonly generation = inject(DatabaseGeneration);
  private readonly navigation = inject(NativeNavigation);
  private readonly location = inject(PlatformLocation) as NativePlatformLocation;

  /** The route's `id`, set by the page. */
  readonly id = signal('');
  readonly status = signal<'loading' | 'ready' | 'missing' | 'error'>('loading');
  private readonly record = signal<CreditCard | undefined>(undefined);

  /** Each section reads, and fails, on its own. */
  readonly purchasesStatus = signal<Load>('loading');
  readonly subscriptionsStatus = signal<Load>('loading');
  private readonly purchases = signal<readonly CardPurchase[]>([]);
  private readonly subscriptions = signal<readonly CardSubscription[]>([]);

  /** A deletion or a change of state is being saved. */
  readonly busy = signal(false);
  readonly removing = signal(false);
  readonly removeError = signal('');
  private readonly purchaseToRemove = signal<CardPurchase | undefined>(undefined);
  readonly removePurchaseError = signal('');
  private readonly openedSubscription = signal<string | undefined>(undefined);
  readonly subscriptionError = signal('');
  readonly cancellingSubscription = signal(false);
  readonly cancelSubscriptionError = signal('');

  readonly card = computed(() => this.record());
  /** The card with the purchases read; without them (still reading, or failed) only its manual balance counts. */
  private readonly account = computed(() => {
    const card = this.card();
    if (!card) return undefined;
    return CardAccount.of(card, this.purchasesStatus() === 'ready' ? this.purchases() : [], now());
  });
  readonly used = computed(() => this.account()?.used.format() ?? '');
  readonly available = computed(() => this.account()?.available.format() ?? '');

  readonly purchaseRows = computed<readonly CardPurchaseRow[]>(() =>
    (this.account()?.purchases ?? []).map(({ purchase, current, installmentAmount, paid }) => ({
      id: purchase.id,
      description: purchase.description,
      date: formatDate(purchase.purchasedAt),
      progress:
        purchase.installments === 1 ? '1 cuota (sin interés)' : `Cuota ${current} de ${purchase.installments}`,
      total: purchase.total.format(),
      installment: `${installmentAmount.format()} / mes`,
      paid,
    })),
  );

  readonly subscriptionRows = computed<readonly CardSubscriptionRow[]>(() =>
    this.subscriptions().map((subscription) => ({
      id: subscription.id,
      name: subscription.name,
      charge: `${chargeText(subscription)} · ${FREQUENCY_LABELS[subscription.frequency]}`,
      amount: subscription.amount.format(),
      status: subscription.status,
    })),
  );
  readonly activeSubscriptions = computed(
    () => this.subscriptions().filter((subscription) => subscription.status === 'active').length,
  );

  /** The subscription whose panel is open, as it is now stored. */
  readonly subscription = computed(() => this.subscriptions().find((item) => item.id === this.openedSubscription()));
  readonly subscriptionFrequency = computed(() => FREQUENCY_LABELS[this.subscription()?.frequency ?? 'monthly']);
  readonly subscriptionCharge = computed(() => {
    const subscription = this.subscription();
    if (!subscription) return '';
    return subscription.frequency === 'monthly'
      ? `Día ${subscription.chargeDay} de cada mes`
      : `${subscription.chargeDay} de ${monthName(subscription.chargeMonth ?? 1)}`;
  });
  readonly subscriptionAmount = computed(() => this.subscription()?.amount.format() ?? '');

  readonly removeMessage = computed(() => {
    const lost = `${plural(this.purchases().length, 'compra', 'compras')} y ${plural(this.subscriptions().length, 'suscripción', 'suscripciones')}`;
    const unread =
      this.purchasesStatus() === 'error' || this.subscriptionsStatus() === 'error'
        ? ' No se pudieron leer todos sus registros: se borrarán igual.'
        : '';
    return `¿Eliminar ${this.card()?.name ?? ''}? Se borrarán ${lost}. Esta acción no se puede deshacer.${unread}`;
  });
  readonly removeDetails = computed<readonly ConfirmDetail[]>(() => {
    const card = this.card();
    if (!card) return [];
    return [
      { label: 'Tarjeta', value: card.name },
      { label: 'Compras que se borrarán', value: plural(this.purchases().length, 'compra', 'compras') },
      {
        label: 'Suscripciones que se borrarán',
        value: plural(this.subscriptions().length, 'suscripción', 'suscripciones'),
      },
    ];
  });

  readonly removePurchaseMessage = computed(
    () => `¿Eliminar la compra ${this.purchaseToRemove()?.description ?? ''}? Su saldo pendiente deja de sumar al saldo utilizado.`,
  );
  readonly removePurchaseDetails = computed<readonly ConfirmDetail[]>(() => {
    const purchase = this.purchaseToRemove();
    const card = this.card();
    if (!purchase || !card) return [];
    return [
      { label: 'Compra', value: purchase.description },
      { label: 'Valor total', value: purchase.total.format() },
      { label: 'Saldo pendiente', value: purchase.pending(card.cutoffDay, now()).format() },
    ];
  });
  readonly removingPurchase = computed(() => this.purchaseToRemove() !== undefined);

  readonly cancelSubscriptionMessage = computed(
    () => `¿Cancelar ${this.subscription()?.name ?? 'la suscripción'}? Se conserva en la lista y se puede reactivar.`,
  );

  /** One read at a time per part: only the answer to the latest is kept. */
  private cardReads = 0;
  private purchaseReads = 0;
  private subscriptionReads = 0;
  /** Set once the card was deleted here: the screen is on its way out. */
  private leaving = false;

  constructor() {
    effect(() => {
      this.id();
      this.cards.revision();
      this.generation.value();
      untracked(() => void this.loadCard());
    });
    effect(() => {
      this.id();
      this.purchaseService.revision();
      this.generation.value();
      untracked(() => void this.loadPurchases());
    });
    effect(() => {
      this.id();
      this.subscriptionService.revision();
      this.generation.value();
      untracked(() => void this.loadSubscriptions());
    });
  }

  openEdit(): void {
    const card = this.card();
    const account = this.account();
    if (card && account) this.form.edit(card, account.used);
  }

  openAddPurchase(): void {
    if (this.card()) this.purchaseForm.open(this.id());
  }

  openEditPurchase(purchaseId: string): void {
    const purchase = this.purchases().find((item) => item.id === purchaseId);
    if (purchase) this.purchaseForm.edit(purchase);
  }

  openAddSubscription(): void {
    if (this.card()) this.subscriptionForm.open(this.id());
  }

  openSubscription(subscriptionId: string): void {
    if (!this.subscriptions().some((item) => item.id === subscriptionId)) return;
    this.subscriptionError.set('');
    this.openedSubscription.set(subscriptionId);
  }

  closeSubscription(): void {
    if (!this.busy()) this.openedSubscription.set(undefined);
  }

  /** Closes the panel and opens the subscription's form with its values. */
  modifySubscription(): void {
    const subscription = this.subscription();
    if (!subscription) return;
    this.openedSubscription.set(undefined);
    this.subscriptionForm.edit(subscription);
  }

  suspendSubscription(): Promise<void> {
    return this.changeState((subscription) => this.subscriptionService.suspend(subscription));
  }

  resumeSubscription(): Promise<void> {
    return this.changeState((subscription) => this.subscriptionService.resume(subscription));
  }

  reactivateSubscription(): Promise<void> {
    return this.changeState((subscription) => this.subscriptionService.reactivate(subscription));
  }

  /** Asks first: cancelling is the one change of state that is confirmed. */
  openCancelSubscription(): void {
    if (!this.subscription()) return;
    this.cancelSubscriptionError.set('');
    this.cancellingSubscription.set(true);
  }

  closeCancelSubscription(): void {
    if (!this.busy()) this.cancellingSubscription.set(false);
  }

  async confirmCancelSubscription(): Promise<void> {
    const subscription = this.subscription();
    if (!subscription || !this.cancellingSubscription() || this.busy()) return;
    this.busy.set(true);
    this.cancelSubscriptionError.set('');
    const result = await this.subscriptionService.cancel(subscription);
    this.busy.set(false);

    if (!result.isOk) {
      this.cancelSubscriptionError.set(result.error.message);
      return;
    }
    this.cancellingSubscription.set(false);
    this.openedSubscription.set(undefined);
  }

  openRemovePurchase(purchaseId: string): void {
    const purchase = this.purchases().find((item) => item.id === purchaseId);
    if (!purchase) return;
    this.removePurchaseError.set('');
    this.purchaseToRemove.set(purchase);
  }

  closeRemovePurchase(): void {
    if (!this.busy()) this.purchaseToRemove.set(undefined);
  }

  async confirmRemovePurchase(): Promise<void> {
    const purchase = this.purchaseToRemove();
    if (!purchase || this.busy()) return;
    this.busy.set(true);
    this.removePurchaseError.set('');
    const result = await this.purchaseService.remove(purchase);
    this.busy.set(false);

    if (!result.isOk) this.removePurchaseError.set(result.error.message);
    else this.purchaseToRemove.set(undefined);
  }

  openRemove(): void {
    if (!this.card()) return;
    this.removeError.set('');
    this.removing.set(true);
  }

  closeRemove(): void {
    if (!this.busy()) this.removing.set(false);
  }

  async confirmRemove(): Promise<void> {
    if (!this.removing() || this.busy()) return;
    this.busy.set(true);
    this.removeError.set('');
    this.leaving = true;
    const result = await this.cards.remove(this.id());
    this.leaving = result.isOk;
    this.busy.set(false);

    if (!result.isOk) {
      this.removeError.set(result.error.message);
      return;
    }
    this.removing.set(false);
    this.back();
  }

  /**
   * Back to where the page was opened from. When it is the first entry of the history, as after
   * a deep link, there is nothing behind it, so it replaces the stack with the cards list.
   */
  back(): void {
    if (this.location.ɵurlAt(-1) === null) void this.navigation.reset('/tarjetas');
    else this.navigation.back();
  }

  /** One write at a time. On failure the panel stays open with the message and the state is kept. */
  private async changeState(
    change: (subscription: CardSubscription) => Promise<Result<CardSubscription>>,
  ): Promise<void> {
    const subscription = this.subscription();
    if (!subscription || this.busy()) return;
    this.busy.set(true);
    this.subscriptionError.set('');
    const result = await change(subscription);
    this.busy.set(false);

    if (!result.isOk) this.subscriptionError.set(result.error.message);
    else this.openedSubscription.set(undefined);
  }

  private async loadCard(): Promise<void> {
    const id = this.id();
    if (!id || this.leaving) return;
    if (this.card()?.id !== id) {
      this.record.set(undefined);
      this.status.set('loading');
    }

    const read = ++this.cardReads;
    const found = await this.cards.byId(id);
    if (read !== this.cardReads || this.leaving) return;

    this.record.set(found.isOk ? found.data : undefined);
    this.status.set(!found.isOk ? 'error' : found.data ? 'ready' : 'missing');
  }

  private async loadPurchases(): Promise<void> {
    const id = this.id();
    if (!id || this.leaving) return;
    if (this.purchases().some((purchase) => purchase.cardId !== id)) this.purchases.set([]);

    const read = ++this.purchaseReads;
    const found = await this.purchaseService.ofCard(id);
    if (read !== this.purchaseReads || this.leaving) return;

    if (found.isOk) this.purchases.set(found.data);
    this.purchasesStatus.set(found.isOk ? 'ready' : 'error');
  }

  private async loadSubscriptions(): Promise<void> {
    const id = this.id();
    if (!id || this.leaving) return;
    if (this.subscriptions().some((subscription) => subscription.cardId !== id)) this.subscriptions.set([]);

    const read = ++this.subscriptionReads;
    const found = await this.subscriptionService.ofCard(id);
    if (read !== this.subscriptionReads || this.leaving) return;

    if (found.isOk) this.subscriptions.set(found.data);
    this.subscriptionsStatus.set(found.isOk ? 'ready' : 'error');
  }
}

/** `Cobro día 10` for a monthly subscription, `Cobro 25 Mar` for a yearly one. */
function chargeText(subscription: CardSubscription): string {
  return subscription.frequency === 'monthly'
    ? `Cobro día ${subscription.chargeDay}`
    : `Cobro ${subscription.chargeDay} ${monthAbbreviation(subscription.chargeMonth ?? 1)}`;
}
