import { Injectable, inject, signal } from '@angular/core';

import {
  CardSubscription,
  type CardSubscriptionTerms,
  type SubscriptionFrequency,
} from '@src/app/core/entities/card-subscription.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the subscription form collects, as typed. `chargeMonth` only counts when it is yearly. */
export interface CardSubscriptionDraft {
  name: string;
  frequency: SubscriptionFrequency;
  amount: string;
  chargeDay: string;
  chargeMonth: string;
}

const SAVE_FAILED = 'No se pudo guardar la suscripción. Intenta de nuevo.';
const STATE_FAILED = 'No se pudo cambiar el estado de la suscripción. Intenta de nuevo.';

/**
 * The subscriptions of a card. Answers with a `Result`, never throws; a failure carries a message
 * fit to show. A subscription is never deleted here: it only changes state.
 */
@Injectable()
export class CardSubscriptionService {
  private readonly repository = inject(CardSubscriptionRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever shows subscriptions reads again. */
  readonly revision = this.writes.asReadonly();

  ofCard(cardId: string): Promise<Result<readonly CardSubscription[]>> {
    return this.repository.ofCard(cardId);
  }

  async add(cardId: string, draft: CardSubscriptionDraft): Promise<Result<CardSubscription>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const subscription = CardSubscription.register(terms.data, this.repository.nextId(), cardId, now());
    if (!subscription.isOk) return subscription;

    return this.written(subscription.data, await this.repository.add(subscription.data), SAVE_FAILED);
  }

  async update(subscription: CardSubscription, draft: CardSubscriptionDraft): Promise<Result<CardSubscription>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const edited = subscription.update(terms.data);
    if (!edited.isOk) return edited;

    return this.written(edited.data, await this.repository.update(edited.data), SAVE_FAILED);
  }

  suspend(subscription: CardSubscription): Promise<Result<CardSubscription>> {
    return this.change(subscription.suspend());
  }

  resume(subscription: CardSubscription): Promise<Result<CardSubscription>> {
    return this.change(subscription.resume());
  }

  cancel(subscription: CardSubscription): Promise<Result<CardSubscription>> {
    return this.change(subscription.cancel());
  }

  reactivate(subscription: CardSubscription): Promise<Result<CardSubscription>> {
    return this.change(subscription.reactivate());
  }

  private async change(next: Result<CardSubscription>): Promise<Result<CardSubscription>> {
    if (!next.isOk) return next;
    return this.written(next.data, await this.repository.update(next.data), STATE_FAILED);
  }

  private written(
    subscription: CardSubscription,
    saved: Result<void>,
    message: string,
  ): Result<CardSubscription> {
    if (!saved.isOk) return Result.fail(new Error(message, { cause: saved.error }));
    this.writes.update((count) => count + 1);
    return Result.ok(subscription);
  }
}

const digitsOf = (text: string): string => text.replace(/\D/g, '');

/** A whole number typed as such; anything else is NaN, which the entity refuses. */
const integerOf = (text: string): number => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN);

/** Names what is missing; the ranges are the entity's to check. */
function termsOf(draft: CardSubscriptionDraft): Result<CardSubscriptionTerms> {
  const amount = digitsOf(draft.amount);
  const yearly = draft.frequency === 'yearly';
  const missing = [
    draft.name.trim() === '' ? 'servicio' : '',
    amount === '' ? 'valor' : '',
    draft.chargeDay.trim() === '' ? 'día de cobro' : '',
    yearly && draft.chargeMonth.trim() === '' ? 'mes de cobro' : '',
  ].filter(Boolean);
  if (missing.length > 0) return Result.fail(new Error(`Falta completar: ${missing.join(', ')}`));

  return Result.ok({
    name: draft.name,
    amount: Money.of(amount),
    frequency: draft.frequency,
    chargeDay: integerOf(draft.chargeDay),
    chargeMonth: yearly ? integerOf(draft.chargeMonth) : undefined,
  });
}
