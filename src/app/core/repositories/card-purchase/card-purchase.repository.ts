import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where the purchases in installments of the credit cards are kept. */
export abstract class CardPurchaseRepository {
  /** Every purchase of every card, in the order they were registered. */
  abstract all(): Promise<Result<readonly CardPurchase[]>>;
  /** The purchases of one card, in the order they were registered. */
  abstract ofCard(cardId: string): Promise<Result<readonly CardPurchase[]>>;
  abstract add(purchase: CardPurchase): Promise<Result<void>>;
  abstract update(purchase: CardPurchase): Promise<Result<void>>;
  abstract remove(id: string): Promise<Result<void>>;
  /** A fresh identity for a purchase that is about to be added. */
  abstract nextId(): string;
}
