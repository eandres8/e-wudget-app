import { Money } from '@src/app/core/entities/money.ts';

/** Value object: what is available now, and what came in and went out this month. */
export class BalanceSummary {
  constructor(
    readonly total: Money,
    readonly monthlyIncome: Money,
    readonly monthlyExpense: Money,
  ) {}

  get monthlyNet(): Money {
    return this.monthlyIncome.minus(this.monthlyExpense);
  }
}
