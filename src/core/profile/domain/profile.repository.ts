import type { UserProfile } from './user-profile.ts';

/** Port: where the signed-in person's profile comes from. */
export abstract class ProfileRepository {
  abstract current(): Promise<UserProfile>;
}
