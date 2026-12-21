import { Injectable } from '@angular/core';

import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Subscriptions kept in memory; it starts empty. */
@Injectable()
export class MockCardSubscriptionRepository extends CardSubscriptionRepository {
  private subscriptions: readonly CardSubscription[] = [];
  private issued = 0;

  async ofCard(cardId: string): Promise<Result<readonly CardSubscription[]>> {
    return Result.ok(this.subscriptions.filter((subscription) => subscription.cardId === cardId));
  }

  async add(subscription: CardSubscription): Promise<Result<void>> {
    this.subscriptions = [...this.subscriptions, subscription];
    return Result.ok(undefined);
  }

  async update(subscription: CardSubscription): Promise<Result<void>> {
    this.subscriptions = this.subscriptions.map((current) =>
      current.id === subscription.id ? subscription : current,
    );
    return Result.ok(undefined);
  }

  nextId(): string {
    return `subscription-new-${++this.issued}`;
  }
}
