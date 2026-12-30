import { Injectable, inject } from '@angular/core';

import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import type { InboxChanges } from '@src/app/core/entities/notification-plan/reconcile-inbox.ts';
import {
  toNotification,
  toNotificationModel,
  type NotificationModel,
} from '@src/app/core/models/notification.model.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Notifications kept in the app's SQLite database. Nothing is cached. */
@Injectable()
export class SqliteNotificationRepository extends NotificationRepository {
  private readonly storage = inject(StorageService);

  /** Every notification that can be read; one that cannot is logged and left out. */
  async all(): Promise<Result<readonly AppNotification[]>> {
    const rows = await this.storage.all<NotificationModel>('SELECT * FROM notification ORDER BY occurred_at DESC, id');
    if (!rows.isOk) return rows;

    return Result.ok(
      rows.data.flatMap((row) => {
        const notification = toNotification(row);
        if (notification.isOk) return [notification.data];
        console.error('Notification skipped', notification.error);
        return [];
      }),
    );
  }

  async apply({ added, updated, removedIds }: InboxChanges): Promise<Result<void>> {
    const statements = [
      ...removedIds.map((id) => ({ sql: 'DELETE FROM notification WHERE id = ?', params: [id] })),
      ...updated.map(toNotificationModel).map((model) => ({
        sql: 'UPDATE notification SET event_on = ?, content = ? WHERE id = ?',
        params: [model.event_on, model.content, model.id],
      })),
      // An id already there is an unreadable row, which the plan could not see: it is replaced.
      ...added.map(toNotificationModel).map((model) => ({
        sql: `INSERT OR REPLACE INTO notification (id, kind, event_on, occurred_at, is_read, content)
              VALUES (?, ?, ?, ?, ?, ?)`,
        params: [model.id, model.kind, model.event_on, model.occurred_at, model.is_read, model.content],
      })),
    ];
    return statements.length === 0 ? Result.ok(undefined) : this.storage.transaction(statements);
  }

  markRead(id: string): Promise<Result<void>> {
    return this.storage.run('UPDATE notification SET is_read = 1 WHERE id = ?', id);
  }

  clear(): Promise<Result<void>> {
    return this.storage.run('DELETE FROM notification');
  }
}
