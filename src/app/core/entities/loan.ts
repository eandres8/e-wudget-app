import { LoanAmortization, type LoanOrigin, type LoanOutlook } from '@src/app/core/entities/loan-amortization.ts';
import { Money } from '@src/app/core/entities/money.ts';
import {
  addMonths,
  dayOfMonth,
  differenceInCalendarDays,
  nextDayOfMonth,
  startOfMonth,
  type Moment,
} from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Where a loan stands: up to date, due this month, past due or closed. */
export type LoanStatus = 'current' | 'pending' | 'overdue' | 'closed';

/** What the user decides about a loan, when registering or editing it. */
export interface LoanTerms {
  bank: string;
  label: string;
  pending: Money;
  installment: Money;
  /** The day of the month an installment is due, 1 to 31. */
  dueDay: number;
  /** The number of the next installment to pay, from 1. */
  nextInstallment: number;
  /** What the loan started as; unknown for the loans stored before it was asked. */
  origin?: LoanOrigin;
}

export interface LoanProps extends LoanTerms {
  id: string;
  nextDueOn: Moment;
  createdAt: Moment;
  closedOn?: Moment;
}

/** Value object: an installment already paid, as recorded in the movements. */
export class LoanPayment {
  constructor(
    readonly installmentNumber: number,
    readonly amount: Money,
    readonly paidAt: Moment,
  ) {}
}

/** What paying produces: the loan advanced, and what was paid. */
export interface LoanInstallmentPaid {
  loan: Loan;
  installmentNumber: number;
  amount: Money;
}

/** The estimated cost of an open loan. */
export interface LoanProjection {
  monthlyRate: number;
  annualRate: number;
  /** Undefined when the installment does not cover the interest of what is owed. */
  outlook?: LoanOutlook;
}

const CLOSED = 'El préstamo está cerrado';
const ORIGIN_REQUIRED = 'Ingresa el valor desembolsado y el plazo';

/** Aggregate root: a loan in the user's name. Immutable: every change answers with a new loan. */
export class Loan {
  constructor(private readonly props: LoanProps) {}

  /** A new loan: its first installment is due on the next `dueDay`, today included. */
  static register(terms: LoanTerms, id: string, at: Moment): Result<Loan> {
    const checked = check(terms);
    if (!checked.isOk) return checked;
    if (!terms.origin) return fail(ORIGIN_REQUIRED);
    if (!terms.pending.isPositive) return fail('El valor pendiente debe ser mayor que cero');

    return Result.ok(
      new Loan({
        ...checked.data,
        id,
        nextDueOn: nextDayOfMonth(terms.dueDay, at),
        createdAt: at,
      }),
    );
  }

  /**
   * Changes the terms. A new due day moves the pending installment within its month. The next
   * installment must come after the last one paid. The origin cannot be removed once known.
   */
  edit(terms: LoanTerms, lastPaidInstallment = 0): Result<Loan> {
    if (this.isClosed) return fail(CLOSED);
    const checked = check(terms);
    if (!checked.isOk) return checked;
    if (this.origin && !terms.origin) return fail(ORIGIN_REQUIRED);
    if (terms.nextInstallment <= lastPaidInstallment) {
      return fail(`La próxima cuota debe ser mayor que la última pagada (#${lastPaidInstallment})`);
    }

    const due = this.nextDueOn;
    return Result.ok(
      new Loan({
        ...this.props,
        ...checked.data,
        nextDueOn: dayOfMonth(due.getFullYear(), due.getMonth() + 1, terms.dueDay),
      }),
    );
  }

  /** Pays the pending installment, leaving the balance the user states. */
  pay(balanceAfter: Money): Result<LoanInstallmentPaid> {
    if (this.isClosed) return fail(CLOSED);
    if (!this.hasPendingInstallment) return fail('El préstamo no tiene cuotas pendientes');
    if (isNegative(balanceAfter)) return fail('El saldo no puede ser negativo');

    // Computed from `dueDay`, not from the previous date: the 31st survives February.
    const month = addMonths(startOfMonth(this.nextDueOn), 1);
    const loan = new Loan({
      ...this.props,
      pending: balanceAfter,
      nextInstallment: this.nextInstallment + 1,
      nextDueOn: dayOfMonth(month.getFullYear(), month.getMonth() + 1, this.dueDay),
    });
    return Result.ok({ loan, installmentNumber: this.nextInstallment, amount: this.installment });
  }

  /** Keeps the loan and its payments, but takes no more of either. Allowed with a balance. */
  close(at: Moment): Result<Loan> {
    if (this.isClosed) return fail(CLOSED);
    return Result.ok(new Loan({ ...this.props, closedOn: at }));
  }

  /** Nothing for a closed loan, or while its origin is unknown. */
  projection(): LoanProjection | undefined {
    if (this.isClosed || !this.origin) return undefined;
    const amortization = LoanAmortization.of(this.origin, this.installment);
    if (!amortization.isOk) return undefined;

    const { monthlyRate, annualRate } = amortization.data;
    return { monthlyRate, annualRate, outlook: amortization.data.outlookFor(this.pending) };
  }

  statusOn(today: Moment): LoanStatus {
    if (this.isClosed) return 'closed';
    if (!this.pending.isPositive) return 'current';
    if (differenceInCalendarDays(this.nextDueOn, today) < 0) return 'overdue';
    const thisMonth = startOfMonth(this.nextDueOn).getTime() === startOfMonth(today).getTime();
    return thisMonth ? 'pending' : 'current';
  }

  get isClosed(): boolean {
    return this.props.closedOn !== undefined;
  }
  get hasPendingInstallment(): boolean {
    return !this.isClosed && this.props.pending.isPositive;
  }

  get id(): string {
    return this.props.id;
  }
  get bank(): string {
    return this.props.bank;
  }
  get label(): string {
    return this.props.label;
  }
  get pending(): Money {
    return this.props.pending;
  }
  get installment(): Money {
    return this.props.installment;
  }
  get origin(): LoanOrigin | undefined {
    return this.props.origin;
  }
  get dueDay(): number {
    return this.props.dueDay;
  }
  get nextInstallment(): number {
    return this.props.nextInstallment;
  }
  get nextDueOn(): Moment {
    return this.props.nextDueOn;
  }
  get createdAt(): Moment {
    return this.props.createdAt;
  }
  get closedOn(): Moment | undefined {
    return this.props.closedOn;
  }
}

const fail = (message: string) => Result.fail(new Error(message));

const isNegative = (money: Money): boolean => !money.isPositive && !money.equals(Money.zero);

/** The rules every set of terms follows; answers with the text trimmed. */
function check(terms: LoanTerms): Result<LoanTerms> {
  const bank = terms.bank.trim();
  if (!bank) return fail('Ingresa el banco');
  if (isNegative(terms.pending)) return fail('El valor pendiente no puede ser negativo');
  if (!terms.installment.isPositive) return fail('La cuota debe ser mayor que cero');
  if (!Number.isInteger(terms.dueDay) || terms.dueDay < 1 || terms.dueDay > 31) {
    return fail('El día de pago debe estar entre 1 y 31');
  }
  if (!Number.isInteger(terms.nextInstallment) || terms.nextInstallment < 1) {
    return fail('La próxima cuota debe ser 1 o más');
  }
  if (terms.origin) {
    const amortization = LoanAmortization.of(terms.origin, terms.installment);
    if (!amortization.isOk) return amortization;
  }
  return Result.ok({ ...terms, bank, label: terms.label.trim() });
}
