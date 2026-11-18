import { Injectable, inject } from '@angular/core';

import type { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Reads who is using the app. Answers with a `Result`, never throws. */
@Injectable()
export class ProfileService {
  private readonly profiles = inject(ProfileRepository);

  currentProfile(): Promise<Result<UserProfile>> {
    return this.profiles.current();
  }
}
