import { Injectable, inject } from '@angular/core';

import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import type { ServicePayment } from '@src/app/core/entities/service-payment-estimate.ts';
import {
  movementInsert,
  paymentsByService,
  tagsByMovement,
  toBalanceSummary,
  toMovement,
  type BalanceModel,
  type MovementModel,
  type MovementTagModel,
  type ServicePaymentModel,
} from '@src/app/core/models/movement.model.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** The WHERE clause and its parameters for a period and a filter. */
function within(period: Period, filter: MovementFilter): { where: string; params: (string | number)[] } {
  const conditions = ['occurred_at >= ?', 'occurred_at < ?'];
  const params: (string | number)[] = [period.start.getTime(), period.end.getTime()];
  if (filter.kind !== 'all') {
    conditions.push('kind = ?');
    params.push(filter.kind);
  }
  if (filter.tagIds.length > 0) {
    // EXISTS, not a JOIN: a movement with two of the chosen tags must count once, in the list and in the sums.
    conditions.push(
      `EXISTS (SELECT 1 FROM movement_tag_link l
               WHERE l.movement_id = movement.id AND l.tag_id IN (${filter.tagIds.map(() => '?').join(', ')}))`,
    );
    params.push(...filter.tagIds);
  }
  return { where: conditions.join(' AND '), params };
}

/** Movements kept in the app's SQLite database. Nothing is cached: the ledger changes on every add. */
@Injectable()
export class SqliteMovementRepository extends MovementRepository {
  private readonly storage = inject(StorageService);

  async inPeriod(period: Period, filter: MovementFilter): Promise<Result<readonly Movement[]>> {
    const { where, params } = within(period, filter);
    const rows = await this.storage.all<MovementModel>(
      `SELECT * FROM movement WHERE ${where} ORDER BY occurred_at DESC`,
      ...params,
    );
    if (!rows.isOk) return rows;

    // The tags come in a second query, bound to the same period and filter, so a movement is one row.
    const links = await this.storage.all<MovementTagModel>(
      `SELECT l.movement_id, l.position, t.* FROM movement_tag_link l
         JOIN movement_tag t ON t.id = l.tag_id
       WHERE l.movement_id IN (SELECT id FROM movement WHERE ${where})`,
      ...params,
    );
    if (!links.isOk) return links;

    const tags = tagsByMovement(links.data);
    return Result.ok(rows.data.map((row) => toMovement(row, tags.get(row.id))));
  }

  async summary(period: Period, filter: MovementFilter): Promise<Result<BalanceSummary>> {
    const { where, params } = within(period, filter);
    const row = await this.storage.first<BalanceModel>(
      `SELECT
         COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense
       FROM movement WHERE ${where}`,
      ...params,
    );
    return row.isOk ? Result.ok(toBalanceSummary(row.data)) : row;
  }

  async firstPeriod(): Promise<Result<Period | undefined>> {
    const row = await this.storage.first<{ first: number | null }>(
      'SELECT MIN(occurred_at) AS first FROM movement',
    );
    if (!row.isOk) return row;
    const first = row.data?.first;
    return Result.ok(first == null ? undefined : Period.of(new Date(first)));
  }

  async servicePayments(): Promise<Result<ReadonlyMap<string, readonly ServicePayment[]>>> {
    const rows = await this.storage.all<ServicePaymentModel>(
      `SELECT service_id, amount, occurred_at FROM movement
       WHERE service_id IS NOT NULL ORDER BY occurred_at DESC`,
    );
    return rows.isOk ? Result.ok(paymentsByService(rows.data)) : rows;
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `mv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  add(movement: Movement): Promise<Result<void>> {
    return this.storage.transaction(movementInsert(movement));
  }
}
