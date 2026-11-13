import { Injectable } from '@angular/core';

import { ProfileRepository } from '../domain/profile.repository.ts';
import { UserProfile } from '../domain/user-profile.ts';

@Injectable()
export class MockProfileRepository extends ProfileRepository {
  async current(): Promise<UserProfile> {
    return new UserProfile('Andrés Gómez');
  }
}
