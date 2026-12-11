import { Injectable, inject } from '@angular/core';

import type { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

const ONBOARDED = 'onboarded';
export const DATABASE_ALIAS_KEY = 'database_alias';

/** The setup kept in the app's SQLite database: its rows, plus an `app_setting` flag. */
@Injectable()
export class SqliteSetupRepository extends SetupRepository {
  private readonly storage = inject(StorageService);

  async isCompleted(): Promise<Result<boolean>> {
    const row = await this.storage.first<{ value: string }>(
      'SELECT value FROM app_setting WHERE key = ?',
      ONBOARDED,
    );
    return row.isOk ? Result.ok(row.data?.value === '1') : row;
  }

  complete(setup: InitialSetup): Promise<Result<void>> {
    return this.storage.transaction([
      {
        sql: 'INSERT OR REPLACE INTO profile (id, full_name) VALUES (1, ?)',
        params: [setup.profile.fullName],
      },
      {
        sql: 'INSERT OR REPLACE INTO app_setting (key, value) VALUES (?, ?)',
        params: [DATABASE_ALIAS_KEY, setup.alias.value],
      },
      ...setup.groups.map((group) => ({
        sql: 'INSERT INTO movement_group (id, name, description, icon) VALUES (?, ?, ?, ?)',
        params: [group.id, group.name, group.description, group.icon],
      })),
      ...setup.services.map((service) => ({
        sql: 'INSERT INTO monthly_service (id, name, icon) VALUES (?, ?, ?)',
        params: [service.id, service.name, service.icon],
      })),
      {
        sql: 'INSERT OR REPLACE INTO app_setting (key, value) VALUES (?, ?)',
        params: [ONBOARDED, '1'],
      },
    ]);
  }
}
