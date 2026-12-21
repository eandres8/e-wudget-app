import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Port: where the subscriptions of the credit cards are kept. There is no `remove`: a
 * subscription is deleted only with its card, by `CreditCardRepository.remove`.
 */
export abstract class CardSubscriptionRepository {
  /** The subscriptions of one card, in the order they were registered. */
  abstract ofCard(cardId: string): Promise<Result<readonly CardSubscription[]>>;
  abstract add(subscription: CardSubscription): Promise<Result<void>>;
  abstract update(subscription: CardSubscription): Promise<Result<void>>;
  /** A fresh identity for a subscription that is about to be added. */
  abstract nextId(): string;
}
