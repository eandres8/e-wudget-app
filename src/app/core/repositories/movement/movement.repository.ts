import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import type { Movement } from '@src/app/core/entities/movement.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where movements and the consolidated balance come from. Answers with a `Result`. */
export abstract class MovementRepository {
  /** The latest movements, newest first. */
  abstract recent(limit: number): Promise<Result<readonly Movement[]>>;
  abstract balance(): Promise<Result<BalanceSummary>>;
  /** A fresh identity for a movement that is about to be added. */
  abstract nextId(): string;
  abstract add(movement: Movement): Promise<Result<void>>;
}
