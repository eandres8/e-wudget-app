import type { CardAccount } from '@src/app/core/entities/card-account.ts';
import { Money } from '@src/app/core/entities/money.ts';

/** Value object: what a list of card accounts add up to. */
export class CreditLine {
  private constructor(
    readonly count: number,
    readonly used: Money,
    readonly limit: Money,
  ) {}

  static of(accounts: readonly CardAccount[]): CreditLine {
    const sum = (pick: (account: CardAccount) => Money) =>
      accounts.reduce((total, account) => total.plus(pick(account)), Money.zero);
    return new CreditLine(
      accounts.length,
      sum((account) => account.used),
      sum((account) => account.card.limit),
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
