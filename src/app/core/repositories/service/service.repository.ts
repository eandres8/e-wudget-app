import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: the services the user pays every month. Answers with a `Result`. */
export abstract class ServiceRepository {
  abstract all(): Promise<Result<readonly MonthlyService[]>>;
  abstract add(service: MonthlyService): Promise<Result<void>>;
  /** Replaces the service with the same id. */
  abstract update(service: MonthlyService): Promise<Result<void>>;
  abstract remove(id: string): Promise<Result<void>>;
}
