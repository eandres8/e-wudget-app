import { CardSubscription, type SubscriptionFrequency, type SubscriptionStatus } from '@src/app/core/entities/card-subscription.ts';
import { Money } from '@src/app/core/entities/money.ts';

/** A subscription as it is stored; `charge_month` is null in a monthly one. */
export interface CardSubscriptionModel {
  id: string;
  card_id: string;
  name: string;
  amount: number;
  frequency: SubscriptionFrequency;
  charge_day: number;
  charge_month: number | null;
  status: SubscriptionStatus;
  created_at: number;
}

export function toCardSubscription(model: CardSubscriptionModel): CardSubscription {
  return new CardSubscription({
    id: model.id,
    cardId: model.card_id,
    name: model.name,
    amount: Money.of(model.amount),
    frequency: model.frequency,
    chargeDay: model.charge_day,
    chargeMonth: model.frequency === 'yearly' ? (model.charge_month ?? undefined) : undefined,
    status: model.status,
    createdAt: new Date(model.created_at),
  });
}

export function toCardSubscriptionModel(subscription: CardSubscription): CardSubscriptionModel {
  return {
    id: subscription.id,
    card_id: subscription.cardId,
    name: subscription.name,
    amount: subscription.amount.pesos,
    frequency: subscription.frequency,
    charge_day: subscription.chargeDay,
    charge_month: subscription.frequency === 'yearly' ? (subscription.chargeMonth ?? null) : null,
    status: subscription.status,
    created_at: subscription.createdAt.getTime(),
  };
}
