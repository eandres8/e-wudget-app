import { Injectable, inject, signal } from '@angular/core';

import { loanPaymentCategory } from '@src/app/core/constants/loan-payment.ts';
import { INSTALLMENT_TAG, LOAN_TAG } from '@src/app/core/constants/system-tags.ts';
import { Loan, type LoanPayment, type LoanTerms } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the loan form collects, as typed. */
export interface LoanDraft {
  bank: string;
  label: string;
  principal: string;
  term: string;
  pending: string;
  installment: string;
  dueDay: string;
  nextInstallment: string;
}

export interface LoanWithPayments {
  loan: Loan;
  /** The latest first. */
  payments: readonly LoanPayment[];
}

const GONE = 'El préstamo ya no existe';

/**
 * Loans and what can be done with them. Answers with a `Result`, never throws; a failure carries a
 * message fit to show.
 */
@Injectable()
export class LoanService {
  private readonly loansRepository = inject(LoanRepository);
  private readonly movements = inject(MovementRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever shows loans reads again. */
  readonly revision = this.writes.asReadonly();

  loans(): Promise<Result<readonly Loan[]>> {
    return this.loansRepository.all();
  }

  /** The loan and its payments, or undefined when there is no such loan. */
  async loan(id: string): Promise<Result<LoanWithPayments | undefined>> {
    const found = await this.loansRepository.byId(id);
    if (!found.isOk) return found;
    if (!found.data) return Result.ok(undefined);

    const payments = await this.loansRepository.paymentsOf(id);
    if (!payments.isOk) return payments;
    return Result.ok({ loan: found.data, payments: payments.data });
  }

  async register(draft: LoanDraft): Promise<Result<Loan>> {
    const terms = termsOf(draft, { registering: true });
    if (!terms.isOk) return terms;
    const loan = Loan.register(terms.data, this.loansRepository.nextId(), now());
    if (!loan.isOk) return loan;
    return this.written(loan.data, await this.loansRepository.add(loan.data), 'No se pudo guardar el préstamo');
  }

  async edit(id: string, draft: LoanDraft): Promise<Result<Loan>> {
    const current = await this.existing(id);
    if (!current.isOk) return current;
    const { loan, payments } = current.data;

    const terms = termsOf(draft, { registering: false, hasOrigin: loan.origin !== undefined });
    if (!terms.isOk) return terms;
    const edited = loan.edit(terms.data, payments[0]?.installmentNumber);
    if (!edited.isOk) return edited;
    return this.written(edited.data, await this.loansRepository.update(edited.data), 'No se pudo guardar el préstamo');
  }

  /** Records the pending installment as an expense and leaves the loan with the balance typed. */
  async pay(id: string, balanceAfter: string): Promise<Result<Loan>> {
    const digits = balanceAfter.replace(/\D/g, '');
    if (!digits) return Result.fail(new Error('Ingresa el saldo después del pago'));
    const current = await this.existing(id);
    if (!current.isOk) return current;

    const paid = current.data.loan.pay(Money.of(digits));
    if (!paid.isOk) return paid;
    const { loan, installmentNumber, amount } = paid.data;

    const movement = await attempt(async () =>
      Movement.register(
        {
          kind: 'expense',
          concept: `Cuota #${installmentNumber}`,
          amount,
          category: loanPaymentCategory,
          tags: [LOAN_TAG, INSTALLMENT_TAG],
          detail: loan.bank,
        },
        this.movements.nextId(),
        now(),
      ),
    );
    if (!movement.isOk) return movement;

    const saved = await this.loansRepository.recordPayment(loan, movement.data, installmentNumber);
    return this.written(loan, saved, 'No se pudo registrar el pago');
  }

  async close(id: string): Promise<Result<Loan>> {
    const current = await this.existing(id);
    if (!current.isOk) return current;
    const closed = current.data.loan.close(now());
    if (!closed.isOk) return closed;
    return this.written(closed.data, await this.loansRepository.update(closed.data), 'No se pudo cerrar el préstamo');
  }

  async remove(id: string): Promise<Result<void>> {
    return this.written(undefined, await this.loansRepository.remove(id), 'No se pudo eliminar el préstamo');
  }

  private async existing(id: string): Promise<Result<LoanWithPayments>> {
    const found = await this.loan(id);
    if (!found.isOk) return found;
    return found.data ? Result.ok(found.data) : Result.fail(new Error(GONE));
  }

  private written<T>(value: T, saved: Result<void>, message: string): Result<T> {
    if (!saved.isOk) return Result.fail(new Error(`${message}. Intenta de nuevo.`, { cause: saved.error }));
    this.writes.update((count) => count + 1);
    return Result.ok(value);
  }
}

const digitsOf = (text: string): string => text.replace(/\D/g, '');

/** A whole number typed as such; anything else is NaN, which the entity refuses. */
const integerOf = (text: string): number => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN);

/**
 * Names what is missing; the ranges are the entity's to check. Disbursed value and term go
 * together: both are asked when registering, when the loan already had them or when one is typed.
 * Only an edit admits a balance of zero.
 */
function termsOf(
  draft: LoanDraft,
  { registering, hasOrigin = false }: { registering: boolean; hasOrigin?: boolean },
): Result<LoanTerms> {
  const principal = digitsOf(draft.principal);
  const term = draft.term.trim();
  const pending = digitsOf(draft.pending);
  const installment = digitsOf(draft.installment);
  const hasPending = pending !== '' && (!registering || Number(pending) > 0);
  const asksOrigin = registering || hasOrigin || principal !== '' || term !== '';

  const missing = [
    draft.bank.trim() === '' ? 'banco' : '',
    asksOrigin && !(Number(principal) > 0) ? 'valor desembolsado' : '',
    asksOrigin && term === '' ? 'plazo' : '',
    hasPending ? '' : 'valor pendiente',
    Number(installment) > 0 ? '' : 'cuota mensual',
    draft.dueDay.trim() === '' ? 'día de pago' : '',
  ].filter(Boolean);
  if (missing.length > 0) return Result.fail(new Error(`Falta completar: ${missing.join(', ')}`));

  return Result.ok({
    bank: draft.bank,
    label: draft.label,
    pending: Money.of(pending),
    installment: Money.of(installment),
    dueDay: integerOf(draft.dueDay),
    nextInstallment: draft.nextInstallment.trim() === '' ? 1 : integerOf(draft.nextInstallment),
    origin: asksOrigin ? { principal: Money.of(principal), term: integerOf(term) } : undefined,
  });
}
