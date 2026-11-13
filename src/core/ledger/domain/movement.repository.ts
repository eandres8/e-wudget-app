import type { BalanceSummary } from './balance-summary.ts';
import type { Movement } from './movement.ts';

/** Port: where movements and the consolidated balance come from. */
export abstract class MovementRepository {
  /** The latest movements, newest first. */
  abstract recent(limit: number): Promise<readonly Movement[]>;
  abstract balance(): Promise<BalanceSummary>;
  /** A fresh identity for a movement that is about to be added. */
  abstract nextId(): string;
  abstract add(movement: Movement): Promise<void>;
}
