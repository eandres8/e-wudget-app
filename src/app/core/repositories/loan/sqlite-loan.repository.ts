import { Injectable, inject } from '@angular/core';

import type { Loan, LoanPayment } from '@src/app/core/entities/loan.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import { toLoan, toLoanPayment, type LoanModel, type LoanPaymentModel } from '@src/app/core/models/loan.model.ts';
import { movementInsert } from '@src/app/core/models/movement.model.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { toIsoDate } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

const UPDATE = `UPDATE loan SET bank = ?, label = ?, pending = ?, installment = ?, due_day = ?,
                  next_installment = ?, next_due_on = ?, closed_at = ?, principal = ?, term = ?
                WHERE id = ?`;

const updateParams = (loan: Loan) => [
  loan.bank,
  loan.label,
  loan.pending.pesos,
  loan.installment.pesos,
  loan.dueDay,
  loan.nextInstallment,
  toIsoDate(loan.nextDueOn),
  loan.closedOn?.getTime() ?? null,
  loan.origin?.principal.pesos ?? null,
  loan.origin?.term ?? null,
  loan.id,
];

/**
 * Loans kept in the app's SQLite database. Nothing is cached. It writes to `movement` too: that is
 * the only way a payment and its loan change in one transaction.
 */
@Injectable()
export class SqliteLoanRepository extends LoanRepository {
  private readonly storage = inject(StorageService);

  async all(): Promise<Result<readonly Loan[]>> {
    const rows = await this.storage.all<LoanModel>('SELECT * FROM loan ORDER BY created_at, rowid');
    return rows.isOk ? Result.ok(rows.data.map(toLoan)) : rows;
  }

  async byId(id: string): Promise<Result<Loan | undefined>> {
    const row = await this.storage.first<LoanModel>('SELECT * FROM loan WHERE id = ?', id);
    if (!row.isOk) return row;
    return Result.ok(row.data ? toLoan(row.data) : undefined);
  }

  async paymentsOf(loanId: string): Promise<Result<readonly LoanPayment[]>> {
    const rows = await this.storage.all<LoanPaymentModel>(
      `SELECT installment_number, amount, occurred_at FROM movement
       WHERE loan_id = ? ORDER BY installment_number DESC`,
      loanId,
    );
    return rows.isOk ? Result.ok(rows.data.map(toLoanPayment)) : rows;
  }

  add(loan: Loan): Promise<Result<void>> {
    return this.storage.run(
      `INSERT INTO loan (id, bank, label, pending, installment, due_day, next_installment,
                         next_due_on, created_at, closed_at, principal, term)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      loan.id,
      loan.bank,
      loan.label,
      loan.pending.pesos,
      loan.installment.pesos,
      loan.dueDay,
      loan.nextInstallment,
      toIsoDate(loan.nextDueOn),
      loan.createdAt.getTime(),
      loan.closedOn?.getTime() ?? null,
      loan.origin?.principal.pesos ?? null,
      loan.origin?.term ?? null,
    );
  }

  update(loan: Loan): Promise<Result<void>> {
    return this.storage.run(UPDATE, ...updateParams(loan));
  }

  recordPayment(loan: Loan, movement: Movement, installmentNumber: number): Promise<Result<void>> {
    return this.storage.transaction([
      { sql: UPDATE, params: updateParams(loan) },
      ...movementInsert(movement, { loanId: loan.id, installmentNumber }),
    ]);
  }

  remove(id: string): Promise<Result<void>> {
    return this.storage.transaction([
      {
        sql: 'DELETE FROM movement_tag_link WHERE movement_id IN (SELECT id FROM movement WHERE loan_id = ?)',
        params: [id],
      },
      { sql: 'DELETE FROM movement WHERE loan_id = ?', params: [id] },
      { sql: 'DELETE FROM loan WHERE id = ?', params: [id] },
    ]);
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `loan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
