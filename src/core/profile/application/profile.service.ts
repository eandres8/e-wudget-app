import { Injectable, inject } from '@angular/core';

import { attempt } from '../../utils/attempt.ts';
import type { Result } from '../../utils/types/result.type.ts';
import { ProfileRepository } from '../domain/profile.repository.ts';
import type { UserProfile } from '../domain/user-profile.ts';

/** Reads who is using the app. Answers with a `Result`, never throws. */
@Injectable()
export class ProfileService {
  private readonly profiles = inject(ProfileRepository);

  currentProfile(): Promise<Result<UserProfile>> {
    return attempt(() => this.profiles.current());
  }
}
