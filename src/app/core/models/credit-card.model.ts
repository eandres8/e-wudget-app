import { CreditCard, type CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';

/** A credit card as it is stored. */
export interface CreditCardModel {
  id: string;
  name: string;
  network: CardNetwork;
  last4: string;
  credit_limit: number;
  used: number;
  cutoff_day: number;
  due_day: number;
  created_at: number;
}

export function toCreditCard(model: CreditCardModel): CreditCard {
  return new CreditCard({
    id: model.id,
    name: model.name,
    network: model.network,
    last4: model.last4,
    limit: Money.of(model.credit_limit),
    manualBalance: Money.of(model.used),
    cutoffDay: model.cutoff_day,
    dueDay: model.due_day,
    createdAt: new Date(model.created_at),
  });
}

export function toCreditCardModel(card: CreditCard): CreditCardModel {
  return {
    id: card.id,
    name: card.name,
    network: card.network,
    last4: card.last4,
    credit_limit: card.limit.pesos,
    used: card.manualBalance.pesos,
    cutoff_day: card.cutoffDay,
    due_day: card.dueDay,
    created_at: card.createdAt.getTime(),
  };
}
