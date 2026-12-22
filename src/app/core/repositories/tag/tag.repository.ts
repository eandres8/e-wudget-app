import type { Tag } from '@src/app/core/entities/tag.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: the tags a movement can carry, the system's included. Answers with a `Result`. */
export abstract class TagRepository {
  /** The user's tags by name, then the system's. */
  abstract all(): Promise<Result<readonly Tag[]>>;
  abstract add(tag: Tag): Promise<Result<void>>;
  /** Replaces the user's tag with the same id. Movements follow it by reference. A system tag is left as it is. */
  abstract update(tag: Tag): Promise<Result<void>>;
  /** Removes a user's tag from every movement and deletes it. A system tag is left as it is. */
  abstract remove(id: string): Promise<Result<void>>;
}
