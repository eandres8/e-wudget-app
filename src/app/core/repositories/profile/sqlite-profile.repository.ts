import { Injectable, inject } from '@angular/core';

import type { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { toUserProfile, type ProfileModel } from '@src/app/core/models/profile.model.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** The profile kept in the app's SQLite database. Read once, then served from memory. */
@Injectable()
export class SqliteProfileRepository extends ProfileRepository {
  private readonly storage = inject(StorageService);
  private readonly generation = inject(DatabaseGeneration);
  private cached: UserProfile | undefined;
  /** The generation the cache was read in: a recreated database makes it stale. */
  private cachedIn = 0;

  async current(): Promise<Result<UserProfile>> {
    if (this.cached && this.cachedIn === this.generation.value()) return Result.ok(this.cached);

    const row = await this.storage.first<ProfileModel>(
      'SELECT full_name FROM profile WHERE id = 1',
    );
    if (!row.isOk) return row;
    if (!row.data) return Result.fail(new Error('There is no profile yet'));

    this.cached = toUserProfile(row.data);
    this.cachedIn = this.generation.value();
    return Result.ok(this.cached);
  }
}
