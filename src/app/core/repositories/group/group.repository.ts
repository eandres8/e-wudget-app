import type { Group } from '@src/app/core/entities/group.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: the groups a movement can be registered against. Answers with a `Result`. */
export abstract class GroupRepository {
  abstract all(): Promise<Result<readonly Group[]>>;
  abstract add(group: Group): Promise<Result<void>>;
  /** Replaces the group with the same id. Movements already registered follow a rename. */
  abstract update(group: Group): Promise<Result<void>>;
  abstract remove(id: string): Promise<Result<void>>;
}
