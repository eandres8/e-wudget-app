import { Injectable, inject } from '@angular/core';

import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { toCreditCard, type CreditCardModel } from '@src/app/core/models/credit-card.model.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Credit cards kept in the app's SQLite database. Nothing is cached. */
@Injectable()
export class SqliteCreditCardRepository extends CreditCardRepository {
  private readonly storage = inject(StorageService);

  async all(): Promise<Result<readonly CreditCard[]>> {
    const rows = await this.storage.all<CreditCardModel>('SELECT * FROM credit_card ORDER BY created_at, rowid');
    return rows.isOk ? Result.ok(rows.data.map(toCreditCard)) : rows;
  }

  async byId(id: string): Promise<Result<CreditCard | undefined>> {
    const row = await this.storage.first<CreditCardModel>('SELECT * FROM credit_card WHERE id = ?', id);
    if (!row.isOk) return row;
    return Result.ok(row.data ? toCreditCard(row.data) : undefined);
  }

  add(card: CreditCard): Promise<Result<void>> {
    return this.storage.run(
      `INSERT INTO credit_card (id, name, network, last4, credit_limit, used, cutoff_day, due_day, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      card.id,
      card.name,
      card.network,
      card.last4,
      card.limit.pesos,
      card.manualBalance.pesos,
      card.cutoffDay,
      card.dueDay,
      card.createdAt.getTime(),
    );
  }

  update(card: CreditCard): Promise<Result<void>> {
    return this.storage.run(
      `UPDATE credit_card SET name = ?, network = ?, last4 = ?, credit_limit = ?, used = ?,
                              cutoff_day = ?, due_day = ?
       WHERE id = ?`,
      card.name,
      card.network,
      card.last4,
      card.limit.pesos,
      card.manualBalance.pesos,
      card.cutoffDay,
      card.dueDay,
      card.id,
    );
  }

  remove(id: string): Promise<Result<void>> {
    return this.storage.transaction([
      { sql: 'DELETE FROM card_subscription WHERE card_id = ?', params: [id] },
      { sql: 'DELETE FROM card_purchase WHERE card_id = ?', params: [id] },
      { sql: 'DELETE FROM credit_card WHERE id = ?', params: [id] },
    ]);
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
