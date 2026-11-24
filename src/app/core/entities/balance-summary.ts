import { Money } from '@src/app/core/entities/money.ts';

/** Value object: what came in and what went out in a period. */
export class BalanceSummary {
  constructor(
    readonly income: Money,
    readonly expense: Money,
  ) {}

  get net(): Money {
    return this.income.minus(this.expense);
  }
}
