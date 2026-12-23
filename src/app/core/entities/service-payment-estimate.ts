import { Money } from '@src/app/core/entities/money.ts';
import { addMonths, type Moment } from '@src/app/core/utils/calendar.ts';
import { Decimal } from '@src/app/core/utils/decimal.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** How many of the latest months with payments are averaged. */
const MONTHS_AVERAGED = 3;

/** A payment already made for a service. */
export interface ServicePayment {
  paidAt: Moment;
  amount: Money;
}

/**
 * Value object: what the next payment of a monthly service is expected to be. It assumes the
 * service is billed every month.
 */
export class ServicePaymentEstimate {
  private constructor(
    readonly amount: Money,
    readonly dueDate: Moment,
  ) {}

  /**
   * The average of the monthly totals of the latest months with payments, due one month after the
   * last payment. Without payments there is nothing to estimate from, so it fails.
   */
  static from(payments: readonly ServicePayment[]): Result<ServicePaymentEstimate> {
    if (payments.length === 0) return Result.fail(new Error('No hay pagos para estimar el servicio'));

    const latestFirst = [...payments].sort((a, b) => b.paidAt.getTime() - a.paidAt.getTime());
    const totals = new Map<string, Money>();
    for (const { paidAt, amount } of latestFirst) {
      const month = `${paidAt.getFullYear()}-${paidAt.getMonth()}`;
      totals.set(month, (totals.get(month) ?? Money.zero).plus(amount));
    }

    const recent = [...totals.values()].slice(0, MONTHS_AVERAGED);
    const sum = recent.reduce((total, amount) => total.plus(amount), Money.zero);
    const average = Money.of(Decimal.of(sum.pesos).dividedBy(recent.length));
    return Result.ok(new ServicePaymentEstimate(average, addMonths(latestFirst[0].paidAt, 1)));
  }
}
