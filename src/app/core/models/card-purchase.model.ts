import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { Money } from '@src/app/core/entities/money.ts';

/** A purchase in installments as it is stored. */
export interface CardPurchaseModel {
  id: string;
  card_id: string;
  name: string;
  total: number;
  installments: number;
  purchased_at: number;
  created_at: number;
}

export function toCardPurchase(model: CardPurchaseModel): CardPurchase {
  return new CardPurchase({
    id: model.id,
    cardId: model.card_id,
    description: model.name,
    total: Money.of(model.total),
    installments: model.installments,
    purchasedAt: new Date(model.purchased_at),
    createdAt: new Date(model.created_at),
  });
}

export function toCardPurchaseModel(purchase: CardPurchase): CardPurchaseModel {
  return {
    id: purchase.id,
    card_id: purchase.cardId,
    name: purchase.description,
    total: purchase.total.pesos,
    installments: purchase.installments,
    purchased_at: purchase.purchasedAt.getTime(),
    created_at: purchase.createdAt.getTime(),
  };
}
