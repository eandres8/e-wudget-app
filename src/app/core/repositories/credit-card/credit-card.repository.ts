import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where credit cards are kept. Answers with a `Result`. */
export abstract class CreditCardRepository {
  /** Every card, in the order they were registered. */
  abstract all(): Promise<Result<readonly CreditCard[]>>;
  abstract add(card: CreditCard): Promise<Result<void>>;
  /** A fresh identity for a card that is about to be added. */
  abstract nextId(): string;
}
