import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import type { InboxChanges } from '@src/app/core/entities/notification-plan/reconcile-inbox.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where the notifications told to the user are kept. Answers with a `Result`. */
export abstract class NotificationRepository {
  abstract all(): Promise<Result<readonly AppNotification[]>>;
  /** Applies every change or none. An update never touches whether it was read. */
  abstract apply(changes: InboxChanges): Promise<Result<void>>;
  /** Marks one as read; an id that is not there changes nothing. */
  abstract markRead(id: string): Promise<Result<void>>;
  abstract clear(): Promise<Result<void>>;
}
