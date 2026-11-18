import { Injectable } from '@angular/core';

import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';

@Injectable()
export class MockProfileRepository extends ProfileRepository {
  async current(): Promise<Result<UserProfile>> {
    return Result.ok(new UserProfile('Andrés Gómez'));
  }
}
