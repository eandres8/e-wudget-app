import { Injectable } from '@angular/core';

import { appDatabase } from '../../shared/persistence/app.database.ts';
import { now, startOfMonth } from '../../shared/time/calendar.ts';
import { BalanceSummary } from '../domain/balance-summary.ts';
import { Money } from '../domain/money.ts';
import { Movement, type MovementKind } from '../domain/movement.ts';
import { MovementRepository } from '../domain/movement.repository.ts';

interface MovementRow {
  id: string;
  concept: string;
  amount: number;
  kind: MovementKind;
  place: string;
  detail: string;
  icon: string;
  occurred_at: number;
}

interface BalanceRow {
  total: number | null;
  income: number | null;
  expense: number | null;
}

/** Movements kept in the app's SQLite database. */
@Injectable()
export class SqliteMovementRepository extends MovementRepository {
  async recent(limit: number): Promise<readonly Movement[]> {
    const db = await appDatabase.ready();
    const rows = await db.getAllAsync<MovementRow>(
      'SELECT * FROM movement ORDER BY occurred_at DESC LIMIT ?',
      limit,
    );
    return rows.map(toMovement);
  }

  async balance(): Promise<BalanceSummary> {
    const db = await appDatabase.ready();
    const row = await db.getFirstAsync<BalanceRow>(
      `SELECT
         COALESCE(SUM(CASE kind WHEN 'income' THEN amount ELSE -amount END), 0) AS total,
         COALESCE(SUM(CASE WHEN kind = 'income' AND occurred_at >= ? THEN amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN kind = 'expense' AND occurred_at >= ? THEN amount END), 0) AS expense
       FROM movement`,
      startOfMonth(now()).getTime(),
      startOfMonth(now()).getTime(),
    );

    return new BalanceSummary(
      Money.of(row?.total ?? 0),
      Money.of(row?.income ?? 0),
      Money.of(row?.expense ?? 0),
    );
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `mv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  async add(movement: Movement): Promise<void> {
    const db = await appDatabase.ready();
    await db.runAsync(
      `INSERT INTO movement (id, concept, amount, kind, place, detail, icon, occurred_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      movement.id,
      movement.concept,
      movement.amount.pesos,
      movement.kind,
      movement.place,
      movement.detail,
      movement.icon,
      movement.occurredAt.getTime(),
    );
  }
}

function toMovement(row: MovementRow): Movement {
  return new Movement({
    id: row.id,
    concept: row.concept,
    amount: Money.of(row.amount),
    kind: row.kind,
    place: row.place,
    detail: row.detail,
    icon: row.icon,
    occurredAt: new Date(row.occurred_at),
  });
}
