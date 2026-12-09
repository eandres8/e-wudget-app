import { Loan, LoanPayment } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { fromIsoDate } from '@src/app/core/utils/calendar.ts';

/** A loan as it is stored. */
export interface LoanModel {
  id: string;
  bank: string;
  label: string;
  pending: number;
  installment: number;
  due_day: number;
  next_installment: number;
  next_due_on: string;
  created_at: number;
  closed_at: number | null;
  principal: number | null;
  term: number | null;
}

/** The columns of a movement that describe a loan payment. */
export interface LoanPaymentModel {
  installment_number: number;
  amount: number;
  occurred_at: number;
}

export function toLoan(model: LoanModel): Loan {
  return new Loan({
    id: model.id,
    bank: model.bank,
    label: model.label,
    pending: Money.of(model.pending),
    installment: Money.of(model.installment),
    dueDay: model.due_day,
    nextInstallment: model.next_installment,
    nextDueOn: fromIsoDate(model.next_due_on),
    origin:
      model.principal === null || model.term === null
        ? undefined
        : { principal: Money.of(model.principal), term: model.term },
    createdAt: new Date(model.created_at),
    closedOn: model.closed_at === null ? undefined : new Date(model.closed_at),
  });
}

export function toLoanPayment(model: LoanPaymentModel): LoanPayment {
  return new LoanPayment(model.installment_number, Money.of(model.amount), new Date(model.occurred_at));
}
