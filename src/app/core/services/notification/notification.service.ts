import { Injectable, inject } from '@angular/core';

import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** The user's notifications. Answers with a `Result`, never throws. */
@Injectable()
export class NotificationService {
  private readonly repository = inject(NotificationRepository);

  /** Every notification, the latest first. */
  async notifications(): Promise<Result<readonly AppNotification[]>> {
    const read = await attempt(() => this.repository.all());
    if (!read.isOk) return read;
    if (!read.data.isOk) return read.data;
    return Result.ok([...read.data.data].sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime()));
  }
}
