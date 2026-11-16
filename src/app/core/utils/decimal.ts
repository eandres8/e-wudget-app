import DecimalJs from 'decimal.js';

const Engine = DecimalJs.clone({ precision: 40, rounding: DecimalJs.ROUND_HALF_UP });

/**
 * Facade over the arbitrary-precision library. It is the only file that imports it, so the
 * engine can be replaced without touching the domain.
 */
export class Decimal {
  private constructor(private readonly value: DecimalJs) {}

  static of(value: number | string | Decimal): Decimal {
    return new Decimal(value instanceof Decimal ? value.value : new Engine(value));
  }

  static readonly zero = Decimal.of(0);

  plus(other: Decimal): Decimal {
    return new Decimal(this.value.plus(other.value));
  }

  minus(other: Decimal): Decimal {
    return new Decimal(this.value.minus(other.value));
  }

  times(other: Decimal | number): Decimal {
    return new Decimal(this.value.times(Decimal.of(other).value));
  }

  dividedBy(other: Decimal | number): Decimal {
    return new Decimal(this.value.dividedBy(Decimal.of(other).value));
  }

  negate(): Decimal {
    return new Decimal(this.value.negated());
  }

  abs(): Decimal {
    return new Decimal(this.value.abs());
  }

  /** Rounds half away from zero to `places` decimals. */
  round(places = 0): Decimal {
    return new Decimal(this.value.toDecimalPlaces(places, DecimalJs.ROUND_HALF_UP));
  }

  isNegative(): boolean {
    return this.value.isNegative() && !this.value.isZero();
  }

  isZero(): boolean {
    return this.value.isZero();
  }

  isPositive(): boolean {
    return this.value.isPositive() && !this.value.isZero();
  }

  /** Negative, zero or positive as `this` is lower than, equal to or greater than `other`. */
  compareTo(other: Decimal): number {
    return this.value.comparedTo(other.value);
  }

  equals(other: Decimal): boolean {
    return this.value.equals(other.value);
  }

  toNumber(): number {
    return this.value.toNumber();
  }

  toString(): string {
    return this.value.toString();
  }

  /** Plain notation (never exponential) with exactly `places` decimals. */
  toFixed(places: number): string {
    return this.value.toFixed(places, DecimalJs.ROUND_HALF_UP);
  }
}
