import { Injectable, inject, signal } from '@angular/core';

import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import type { PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { reconcileInbox } from '@src/app/core/entities/notification-plan/reconcile-inbox.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** The user's notifications. Answers with a `Result`, never throws. */
@Injectable()
export class NotificationService {
  private readonly repository = inject(NotificationRepository);

  private readonly writes = signal(0);
  /** Goes up with every change of the list: whoever shows it reads again. */
  readonly revision = this.writes.asReadonly();

  private readonly unread = signal(false);
  /** Some notification has not been read. */
  readonly hasUnread = this.unread.asReadonly();
  /** Only the answer to the latest read counts. */
  private reads = 0;

  constructor() {
    void this.refreshUnread();
  }

  /** Every notification, the latest first. */
  async notifications(): Promise<Result<readonly AppNotification[]>> {
    const read = await this.settle(() => this.repository.all());
    if (!read.isOk) return read;
    return Result.ok([...read.data].sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime()));
  }

  async markRead(id: string): Promise<Result<void>> {
    return this.written(await this.settle(() => this.repository.markRead(id)));
  }

  /** Makes the list agree with the plan. Nothing is written when it already does. */
  async reconcile(planned: readonly PlannedNotification[], now: Moment): Promise<Result<void>> {
    const stored = await this.settle(() => this.repository.all());
    if (!stored.isOk) return stored;

    const changes = reconcileInbox(stored.data, planned, now);
    if (changes.added.length + changes.updated.length + changes.removedIds.length === 0) return Result.ok(undefined);
    return this.written(await this.settle(() => this.repository.apply(changes)));
  }

  async clear(): Promise<Result<void>> {
    return this.written(await this.settle(() => this.repository.clear()));
  }

  private async written(result: Result<void>): Promise<Result<void>> {
    if (!result.isOk) return result;
    this.writes.update((count) => count + 1);
    await this.refreshUnread();
    return result;
  }

  private async refreshUnread(): Promise<void> {
    const read = ++this.reads;
    const all = await this.settle(() => this.repository.all());
    if (all.isOk && read === this.reads) this.unread.set(all.data.some(({ isRead }) => !isRead));
  }

  /** The answer of the repository, with anything it throws as a failure. */
  private async settle<T>(task: () => Promise<Result<T>>): Promise<Result<T>> {
    const answer = await attempt(task);
    return answer.isOk ? answer.data : answer;
  }
}
