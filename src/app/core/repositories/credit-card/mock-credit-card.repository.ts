import { Injectable } from '@angular/core';

import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Three demo cards, one per network. */
@Injectable()
export class MockCreditCardRepository extends CreditCardRepository {
  private cards: readonly CreditCard[] = [
    demo('bancolombia', 'Bancolombia Black', 'visa', '4821', 8_000_000, 2_450_000, 15, 2, 1),
    demo('nu', 'Nu Mastercard', 'mastercard', '0042', 6_000_000, 1_180_000, 10, 25, 2),
    demo('amex', 'Amex Gold', 'amex', '1007', 4_000_000, 660_000, 28, 12, 3),
  ];
  private issued = 0;

  async all(): Promise<Result<readonly CreditCard[]>> {
    return Result.ok(this.cards);
  }

  async byId(id: string): Promise<Result<CreditCard | undefined>> {
    return Result.ok(this.cards.find((card) => card.id === id));
  }

  async add(card: CreditCard): Promise<Result<void>> {
    this.cards = [...this.cards, card];
    return Result.ok(undefined);
  }

  async update(card: CreditCard): Promise<Result<void>> {
    this.cards = this.cards.map((current) => (current.id === card.id ? card : current));
    return Result.ok(undefined);
  }

  async remove(id: string): Promise<Result<void>> {
    this.cards = this.cards.filter((card) => card.id !== id);
    return Result.ok(undefined);
  }

  nextId(): string {
    return `card-new-${++this.issued}`;
  }
}

function demo(
  id: string,
  name: string,
  network: CreditCard['network'],
  last4: string,
  limit: number,
  used: number,
  cutoffDay: number,
  dueDay: number,
  created: number,
): CreditCard {
  return new CreditCard({
    id,
    name,
    network,
    last4,
    limit: Money.of(limit),
    manualBalance: Money.of(used),
    cutoffDay,
    dueDay,
    createdAt: new Date(created),
  });
}
