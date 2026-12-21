import { Injectable } from '@angular/core';

import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Purchases kept in memory; it starts empty. */
@Injectable()
export class MockCardPurchaseRepository extends CardPurchaseRepository {
  private purchases: readonly CardPurchase[] = [];
  private issued = 0;

  async all(): Promise<Result<readonly CardPurchase[]>> {
    return Result.ok(this.purchases);
  }

  async ofCard(cardId: string): Promise<Result<readonly CardPurchase[]>> {
    return Result.ok(this.purchases.filter((purchase) => purchase.cardId === cardId));
  }

  async add(purchase: CardPurchase): Promise<Result<void>> {
    this.purchases = [...this.purchases, purchase];
    return Result.ok(undefined);
  }

  async update(purchase: CardPurchase): Promise<Result<void>> {
    this.purchases = this.purchases.map((current) => (current.id === purchase.id ? purchase : current));
    return Result.ok(undefined);
  }

  async remove(id: string): Promise<Result<void>> {
    this.purchases = this.purchases.filter((purchase) => purchase.id !== id);
    return Result.ok(undefined);
  }

  nextId(): string {
    return `purchase-new-${++this.issued}`;
  }
}
