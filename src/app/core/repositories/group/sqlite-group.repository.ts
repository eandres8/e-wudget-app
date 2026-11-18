import { Injectable, inject } from '@angular/core';

import type { Group } from '@src/app/core/entities/group.ts';
import { toGroup, type GroupModel } from '@src/app/core/models/group.model.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Groups kept in the app's SQLite database. They rarely change, so they are read once. */
@Injectable()
export class SqliteGroupRepository extends GroupRepository {
  private readonly storage = inject(StorageService);
  private cached: readonly Group[] | undefined;

  async all(): Promise<Result<readonly Group[]>> {
    if (this.cached) return Result.ok(this.cached);

    const rows = await this.storage.all<GroupModel>('SELECT * FROM movement_group ORDER BY name');
    if (!rows.isOk) return rows;

    this.cached = rows.data.map(toGroup);
    return Result.ok(this.cached);
  }
}
