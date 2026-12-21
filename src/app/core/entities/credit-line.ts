import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';

/** Value object: what a list of credit cards add up to. */
export class CreditLine {
  private constructor(
    readonly count: number,
    readonly used: Money,
    readonly limit: Money,
  ) {}

  static of(cards: readonly CreditCard[]): CreditLine {
    const sum = (pick: (card: CreditCard) => Money) =>
      cards.reduce((total, card) => total.plus(pick(card)), Money.zero);
    return new CreditLine(
      cards.length,
      sum((card) => card.used),
      sum((card) => card.limit),
    );
  }

  /** The limit minus the balance; never below zero. */
  get available(): Money {
    const left = this.limit.minus(this.used);
    return left.isPositive ? left : Money.zero;
  }

  /** How much of the limit is used: rounded, from 0 to 100, and 0 when there is no limit. */
  get usagePercent(): number {
    if (!this.limit.isPositive) return 0;
    const percent = Math.round((this.used.pesos / this.limit.pesos) * 100);
    return Math.min(100, Math.max(0, percent));
  }
}
