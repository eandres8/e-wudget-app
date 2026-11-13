import { Injectable } from '@angular/core';

import { appDatabase } from '../../shared/persistence/app.database.ts';
import { ProfileRepository } from '../domain/profile.repository.ts';
import { UserProfile } from '../domain/user-profile.ts';

/** The profile kept in the app's SQLite database. */
@Injectable()
export class SqliteProfileRepository extends ProfileRepository {
  async current(): Promise<UserProfile> {
    const db = await appDatabase.ready();
    const row = await db.getFirstAsync<{ full_name: string }>(
      'SELECT full_name FROM profile WHERE id = 1',
    );
    if (!row) throw new Error('There is no profile yet');
    return new UserProfile(row.full_name);
  }
}
