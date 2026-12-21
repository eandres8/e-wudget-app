import { Injectable, inject } from '@angular/core';

import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { toCardPurchase, type CardPurchaseModel } from '@src/app/core/models/card-purchase.model.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Purchases kept in the app's SQLite database. Nothing is cached. */
@Injectable()
export class SqliteCardPurchaseRepository extends CardPurchaseRepository {
  private readonly storage = inject(StorageService);

  async all(): Promise<Result<readonly CardPurchase[]>> {
    const rows = await this.storage.all<CardPurchaseModel>('SELECT * FROM card_purchase ORDER BY created_at, rowid');
    return rows.isOk ? Result.ok(rows.data.map(toCardPurchase)) : rows;
  }

  async ofCard(cardId: string): Promise<Result<readonly CardPurchase[]>> {
    const rows = await this.storage.all<CardPurchaseModel>(
      'SELECT * FROM card_purchase WHERE card_id = ? ORDER BY created_at, rowid',
      cardId,
    );
    return rows.isOk ? Result.ok(rows.data.map(toCardPurchase)) : rows;
  }

  add(purchase: CardPurchase): Promise<Result<void>> {
    return this.storage.run(
      `INSERT INTO card_purchase (id, card_id, name, total, installments, purchased_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      purchase.id,
      purchase.cardId,
      purchase.description,
      purchase.total.pesos,
      purchase.installments,
      purchase.purchasedAt.getTime(),
      purchase.createdAt.getTime(),
    );
  }

  update(purchase: CardPurchase): Promise<Result<void>> {
    return this.storage.run(
      'UPDATE card_purchase SET name = ?, total = ?, installments = ? WHERE id = ?',
      purchase.description,
      purchase.total.pesos,
      purchase.installments,
      purchase.id,
    );
  }

  remove(id: string): Promise<Result<void>> {
    return this.storage.run('DELETE FROM card_purchase WHERE id = ?', id);
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `purchase-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
