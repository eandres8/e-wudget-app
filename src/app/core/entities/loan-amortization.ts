import { Money } from '@src/app/core/entities/money.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What a loan started as: the value disbursed and the number of installments agreed. */
export interface LoanOrigin {
  principal: Money;
  term: number;
}

/** What is left to pay of a balance. */
export interface LoanOutlook {
  installments: number;
  interest: Money;
  /** How the next installment splits; absent when nothing is owed. */
  next?: { interest: Money; principal: Money };
}

const MAX_TERM = 600;
/** A last fraction smaller than this share of an installment is not counted as one more. */
const NEGLIGIBLE_FRACTION = 0.01;
/** Halvings of the interval: past the precision of a `number`. */
const HALVINGS = 100;

/**
 * Value object: a fixed-installment loan, with the rate estimated from what was disbursed, over how
 * many installments and for how much each. Amounts are estimates: rates are plain numbers.
 */
export class LoanAmortization {
  private constructor(
    private readonly installment: Money,
    readonly monthlyRate: number,
  ) {}

  /** Fails when the data cannot describe a loan, with a message fit to show. */
  static of({ principal, term }: LoanOrigin, installment: Money): Result<LoanAmortization> {
    if (!principal.isPositive) return fail('El valor desembolsado debe ser mayor que cero');
    if (!Number.isInteger(term) || term < 1 || term > MAX_TERM) {
      return fail(`El plazo debe estar entre 1 y ${MAX_TERM} cuotas`);
    }
    if (installment.pesos * term < principal.pesos) {
      return fail('La cuota y el plazo no cubren el valor desembolsado');
    }
    return Result.ok(new LoanAmortization(installment, rateOf(principal.pesos, term, installment.pesos)));
  }

  /** The effective annual rate: the monthly one compounded twelve times. */
  get annualRate(): number {
    return Math.pow(1 + this.monthlyRate, 12) - 1;
  }

  /** What paying off `balance` takes; undefined when the installment does not cover its interest. */
  outlookFor(balance: Money): LoanOutlook | undefined {
    if (!balance.isPositive) return { installments: 0, interest: Money.zero };

    const rate = this.monthlyRate;
    const payment = this.installment.pesos;
    if (balance.pesos * rate >= payment) return undefined;

    const exact =
      rate === 0
        ? balance.pesos / payment
        : -Math.log1p((-rate * balance.pesos) / payment) / Math.log1p(rate);
    const interest = Money.of(Math.max(0, payment * exact - balance.pesos));
    const nextInterest = Money.of(balance.pesos * rate);
    const paysDown = this.installment.minus(nextInterest);

    return {
      installments: Math.max(1, Math.ceil(exact - NEGLIGIBLE_FRACTION)),
      interest,
      next: {
        interest: nextInterest,
        principal: paysDown.pesos < balance.pesos ? paysDown : balance,
      },
    };
  }
}

const fail = (message: string) => Result.fail(new Error(message));

/**
 * The monthly rate with which `term` installments pay off exactly `principal`. It has no closed
 * form, so it is bisected between zero and `installment / principal`, where the installment that
 * results is already larger.
 */
function rateOf(principal: number, term: number, installment: number): number {
  if (installment * term === principal) return 0;

  let low = 0;
  let high = installment / principal;
  for (let step = 0; step < HALVINGS; step++) {
    const rate = (low + high) / 2;
    const needed = (principal * rate) / -Math.expm1(-term * Math.log1p(rate));
    if (needed > installment) high = rate;
    else low = rate;
  }
  return (low + high) / 2;
}
