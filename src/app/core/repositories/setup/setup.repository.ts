import type { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: whether the first-run setup was done, and the way to record it. Answers with a `Result`. */
export abstract class SetupRepository {
  abstract isCompleted(): Promise<Result<boolean>>;
  /** Stores the profile, the database alias, the user's tags, the services and the completed flag together, or none of them. */
  abstract complete(setup: InitialSetup): Promise<Result<void>>;
}
