import type { UserProfile } from '@src/app/core/entities/user-profile.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: where the signed-in person's profile comes from. Answers with a `Result`. */
export abstract class ProfileRepository {
  abstract current(): Promise<Result<UserProfile>>;
}
