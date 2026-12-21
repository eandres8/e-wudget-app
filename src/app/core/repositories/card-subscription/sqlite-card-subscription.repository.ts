import { Injectable, inject } from '@angular/core';

import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import {
  toCardSubscription,
  toCardSubscriptionModel,
  type CardSubscriptionModel,
} from '@src/app/core/models/card-subscription.model.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Subscriptions kept in the app's SQLite database. Nothing is cached. */
@Injectable()
export class SqliteCardSubscriptionRepository extends CardSubscriptionRepository {
  private readonly storage = inject(StorageService);

  async ofCard(cardId: string): Promise<Result<readonly CardSubscription[]>> {
    const rows = await this.storage.all<CardSubscriptionModel>(
      'SELECT * FROM card_subscription WHERE card_id = ? ORDER BY created_at, rowid',
      cardId,
    );
    return rows.isOk ? Result.ok(rows.data.map(toCardSubscription)) : rows;
  }

  add(subscription: CardSubscription): Promise<Result<void>> {
    const model = toCardSubscriptionModel(subscription);
    return this.storage.run(
      `INSERT INTO card_subscription (id, card_id, name, amount, frequency, charge_day, charge_month, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      model.id,
      model.card_id,
      model.name,
      model.amount,
      model.frequency,
      model.charge_day,
      model.charge_month,
      model.status,
      model.created_at,
    );
  }

  update(subscription: CardSubscription): Promise<Result<void>> {
    const model = toCardSubscriptionModel(subscription);
    return this.storage.run(
      `UPDATE card_subscription SET name = ?, amount = ?, frequency = ?, charge_day = ?,
                                    charge_month = ?, status = ?
       WHERE id = ?`,
      model.name,
      model.amount,
      model.frequency,
      model.charge_day,
      model.charge_month,
      model.status,
      model.id,
    );
  }

  nextId(): string {
    const random = globalThis.crypto?.randomUUID?.();
    return random ?? `subscription-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
