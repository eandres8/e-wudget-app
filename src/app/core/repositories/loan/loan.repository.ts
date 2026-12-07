import type { Loan, LoanPayment } from '@src/app/core/entities/loan.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where loans and their payments are kept. Answers with a `Result`. */
export abstract class LoanRepository {
  /** Every loan, open or closed, in the order they were registered. */
  abstract all(): Promise<Result<readonly Loan[]>>;
  abstract byId(id: string): Promise<Result<Loan | undefined>>;
  /** The installments paid, the latest first. */
  abstract paymentsOf(loanId: string): Promise<Result<readonly LoanPayment[]>>;
  abstract add(loan: Loan): Promise<Result<void>>;
  abstract update(loan: Loan): Promise<Result<void>>;
  /**
   * Stores the advanced loan and the movement that paid its installment: both or neither. Fails
   * when that installment was already recorded.
   */
  abstract recordPayment(loan: Loan, movement: Movement, installmentNumber: number): Promise<Result<void>>;
  /** Deletes the loan and the movements of its payments: all or nothing. */
  abstract remove(id: string): Promise<Result<void>>;
  /** A fresh identity for a loan that is about to be added. */
  abstract nextId(): string;
}
