import { Injectable, inject } from '@angular/core';

import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import {
  toBalanceSummary,
  toMovement,
  type BalanceModel,
  type MovementModel,
} from '@src/app/core/models/movement.model.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { now, startOfMonth } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Movements kept in the app's SQLite database. Nothing is cached: the ledger changes on every add. */
@Injectable()
export class SqliteMovementRepository extends MovementRepository {
  private readonly storage = inject(StorageService);

  async recent(limit: number): Promise<Result<readonly Movement[]>> {
    const rows = await this.storage.all<MovementModel>(
      'SELECT * FROM movement ORDER BY occurred_at DESC LIMIT ?',
      limit,
    );
    return rows.isOk ? Result.ok(rows.data.map(toMovement)) : rows;
  }

  async balance(): Promise<Result<BalanceSummary>> {
    const monthStart = startOfMonth(now()).getTime();
    const row = await this.storage.first<BalanceModel>(
      `SELECT
         COALESCE(SUM(CASE kind WHEN 'income' THEN amount ELSE -amount END), 0) AS total,
         COALESCE(SUM(CASE WHEN kind = 'income' AND occurred_at >= ? THEN amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN kind = 'expense' AND occurred_at >= ? THEN amount END), 0) AS expense
       FROM movement`,
      monthStart,
      monthStart,
    );
    return row.isOk ? Result.ok(toBalanceSummary(row.data)) : row;
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `mv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  add(movement: Movement): Promise<Result<void>> {
    return this.storage.run(
      `INSERT INTO movement (id, concept, amount, kind, group_name, detail, icon, occurred_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      movement.id,
      movement.concept,
      movement.amount.pesos,
      movement.kind,
      movement.group,
      movement.detail,
      movement.icon,
      movement.occurredAt.getTime(),
    );
  }
}
