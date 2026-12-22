import { Injectable, inject } from '@angular/core';

import { loanPaymentCategory } from '@src/app/core/constants/loan-payment.ts';
import { INSTALLMENT_TAG, LOAN_TAG } from '@src/app/core/constants/system-tags.ts';
import { Loan, LoanPayment } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import type { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { addMonths, daysAgo, moment, now, type Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

interface Paid {
  loanId: string;
  movementId: string;
  payment: LoanPayment;
}

/**
 * Three demo loans, one per payment state, dated from today; the last one has no origin. Their payments are added to the mock
 * movements, so it must be bound together with `MockMovementRepository`.
 */
@Injectable()
export class MockLoanRepository extends LoanRepository {
  private readonly movements = inject(MovementRepository) as MockMovementRepository;
  private loans: readonly Loan[] = [];
  private paid: readonly Paid[] = [];
  private issued = 0;

  constructor() {
    super();
    this.seed();
  }

  async all(): Promise<Result<readonly Loan[]>> {
    return Result.ok(this.loans);
  }

  async byId(id: string): Promise<Result<Loan | undefined>> {
    return Result.ok(this.loans.find((loan) => loan.id === id));
  }

  async paymentsOf(loanId: string): Promise<Result<readonly LoanPayment[]>> {
    return Result.ok(
      this.paid
        .filter((item) => item.loanId === loanId)
        .map((item) => item.payment)
        .sort((a, b) => b.installmentNumber - a.installmentNumber),
    );
  }

  async add(loan: Loan): Promise<Result<void>> {
    this.loans = [...this.loans, loan];
    return Result.ok(undefined);
  }

  async update(loan: Loan): Promise<Result<void>> {
    this.loans = this.loans.map((current) => (current.id === loan.id ? loan : current));
    return Result.ok(undefined);
  }

  async recordPayment(loan: Loan, movement: Movement, installmentNumber: number): Promise<Result<void>> {
    const repeated = this.paid.some(
      (item) => item.loanId === loan.id && item.payment.installmentNumber === installmentNumber,
    );
    if (repeated) return Result.fail(new Error('La cuota ya está registrada'));

    this.keep(loan.id, movement, installmentNumber);
    return this.update(loan);
  }

  async remove(id: string): Promise<Result<void>> {
    for (const item of this.paid.filter((paid) => paid.loanId === id)) {
      this.movements.discard(item.movementId);
    }
    this.paid = this.paid.filter((item) => item.loanId !== id);
    this.loans = this.loans.filter((loan) => loan.id !== id);
    return Result.ok(undefined);
  }

  nextId(): string {
    return `loan-new-${++this.issued}`;
  }

  private keep(loanId: string, movement: Movement, installmentNumber: number): void {
    void this.movements.add(movement);
    const payment = new LoanPayment(installmentNumber, movement.amount, movement.occurredAt);
    this.paid = [...this.paid, { loanId, movementId: movement.id, payment }];
  }

  private seed(): void {
    const today = daysAgo(0, { hours: 0, minutes: 0 });
    const nextMonth = addMonths(now(), 1);
    const demo = (
      id: string,
      bank: string,
      label: string,
      pending: number,
      installment: number,
      nextDueOn: Moment,
      nextInstallment: number,
      payments: number,
      origin?: { principal: number; term: number },
    ) => {
      const loan = new Loan({
        id,
        bank,
        label,
        pending: Money.of(pending),
        installment: Money.of(installment),
        dueDay: nextDueOn.getDate(),
        nextInstallment,
        nextDueOn,
        createdAt: addMonths(today, -payments),
        origin: origin && { principal: Money.of(origin.principal), term: origin.term },
      });
      this.loans = [...this.loans, loan];

      for (let back = 1; back <= payments; back++) {
        const number = nextInstallment - back;
        const movement = Movement.register(
          {
            kind: 'expense',
            concept: `Cuota #${number}`,
            amount: loan.installment,
            category: loanPaymentCategory,
            tags: [LOAN_TAG, INSTALLMENT_TAG],
            detail: bank,
          },
          `mv-${id}-${number}`,
          addMonths(nextDueOn, -back),
        );
        this.keep(id, movement, number);
      }
    };

    // Up to date (due next month), due this month (today) and past due (yesterday).
    const upToDate = moment({ year: nextMonth.getFullYear(), month: nextMonth.getMonth() + 1, day: 5 });
    demo('bancolombia', 'Bancolombia', 'Crédito de libre inversión', 14_200_000, 620_000, upToDate, 13, 4, {
      principal: 20_000_000,
      term: 40,
    });
    demo('davivienda', 'Davivienda', 'Crédito vehículo', 7_850_000, 340_000, today, 18, 3, {
      principal: 12_000_000,
      term: 48,
    });
    demo('bogota', 'Banco de Bogotá', 'Préstamo personal', 2_600_000, 160_000, daysAgo(1, { hours: 0, minutes: 0 }), 8, 2);
  }
}
