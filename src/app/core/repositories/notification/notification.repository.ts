import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where notifications come from. Answers with a `Result`. */
export abstract class NotificationRepository {
  abstract all(): Promise<Result<readonly AppNotification[]>>;
}
