import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import type { Period } from '@src/app/core/entities/period.ts';
import type { ServicePayment } from '@src/app/core/entities/service-payment-estimate.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where movements and their totals come from. Answers with a `Result`. */
export abstract class MovementRepository {
  /** The movements of a period that pass the filter, newest first. */
  abstract inPeriod(period: Period, filter: MovementFilter): Promise<Result<readonly Movement[]>>;
  /** What came in and went out in a period, counting only what passes the filter. */
  abstract summary(period: Period, filter: MovementFilter): Promise<Result<BalanceSummary>>;
  /** The period of the oldest movement, or undefined when there are none. */
  abstract firstPeriod(): Promise<Result<Period | undefined>>;
  /** The payments of every service that has any, by service id, newest first. */
  abstract servicePayments(): Promise<Result<ReadonlyMap<string, readonly ServicePayment[]>>>;
  /** A fresh identity for a movement that is about to be added. */
  abstract nextId(): string;
  abstract add(movement: Movement): Promise<Result<void>>;
}
