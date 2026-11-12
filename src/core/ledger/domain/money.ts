/** Value object: an amount of Colombian pesos, always a whole number and immutable. */
export class Money {
  private constructor(readonly pesos: number) {}

  static of(pesos: number): Money {
    return new Money(Math.round(pesos));
  }

  static readonly zero = Money.of(0);

  plus(other: Money): Money {
    return Money.of(this.pesos + other.pesos);
  }

  minus(other: Money): Money {
    return Money.of(this.pesos - other.pesos);
  }

  negate(): Money {
    return Money.of(-this.pesos);
  }

  /** `$4,850,200`; with `signed`, `+$6,200,000` or `-$1,349,800`. */
  format(options: { signed?: boolean } = {}): string {
    const grouped = Math.abs(this.pesos)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const sign = this.pesos < 0 ? '-' : options.signed ? '+' : '';
    return `${sign}$${grouped}`;
  }
}
