import { Decimal } from '@src/app/core/utils/decimal.ts';

const THOUSANDS_SEPARATOR = '.';
/** Whole pesos show no decimals today; kept for the es-CO format when cents appear. */
export const DECIMAL_SEPARATOR = ',';

/** Value object: an amount of Colombian pesos, always a whole number and immutable. */
export class Money {
  private constructor(private readonly amount: Decimal) {}

  static of(pesos: number | string | Decimal): Money {
    return new Money(Decimal.of(pesos).round());
  }

  static readonly zero = Money.of(0);

  get pesos(): number {
    return this.amount.toNumber();
  }

  get isPositive(): boolean {
    return this.amount.isPositive();
  }

  plus(other: Money): Money {
    return Money.of(this.amount.plus(other.amount));
  }

  minus(other: Money): Money {
    return Money.of(this.amount.minus(other.amount));
  }

  /** Scales by a rate or quantity, rounding to whole pesos: `Money.of(1000).times('0.19')`. */
  times(factor: number | string): Money {
    return Money.of(this.amount.times(Decimal.of(factor)));
  }

  negate(): Money {
    return Money.of(this.amount.negate());
  }

  equals(other: Money): boolean {
    return this.amount.equals(other.amount);
  }

  /** `$4.850.200`; with `signed`, `+$6.200.000` or `-$1.349.800`. */
  format(options: { signed?: boolean } = {}): string {
    const grouped = this.amount
      .abs()
      .toFixed(0)
      .replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEPARATOR);
    const sign = this.amount.isNegative() ? '-' : options.signed ? '+' : '';
    return `${sign}$${grouped}`;
  }
}
