import { Injectable, inject } from '@angular/core';

import type { Group } from '@src/app/core/entities/group.ts';
import { toGroup, type GroupModel } from '@src/app/core/models/group.model.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Groups kept in the app's SQLite database. They rarely change, so they are read once. */
@Injectable()
export class SqliteGroupRepository extends GroupRepository {
  private readonly storage = inject(StorageService);
  private readonly generation = inject(DatabaseGeneration);
  private cached: readonly Group[] | undefined;
  /** The generation the cache was read in: a recreated database makes it stale. */
  private cachedIn = 0;

  async all(): Promise<Result<readonly Group[]>> {
    if (this.cached && this.cachedIn === this.generation.value()) return Result.ok(this.cached);

    const rows = await this.storage.all<GroupModel>('SELECT * FROM movement_group ORDER BY name');
    if (!rows.isOk) return rows;

    this.cached = rows.data.map(toGroup);
    this.cachedIn = this.generation.value();
    return Result.ok(this.cached);
  }

  async add(group: Group): Promise<Result<void>> {
    const saved = await this.storage.run(
      'INSERT INTO movement_group (id, name, description, icon) VALUES (?, ?, ?, ?)',
      group.id,
      group.name,
      group.description,
      group.icon,
    );
    return this.refreshed(saved);
  }

  /**
   * Movements keep the group's name, so they are renamed in the same transaction. Loan payments
   * belong to the reserved group, even if the user once had one by the same name.
   */
  async update(group: Group): Promise<Result<void>> {
    const saved = await this.storage.transaction([
      {
        sql: `UPDATE movement SET group_name = ?
              WHERE loan_id IS NULL AND group_name = (SELECT name FROM movement_group WHERE id = ?)`,
        params: [group.name, group.id],
      },
      {
        sql: 'UPDATE movement_group SET name = ?, description = ?, icon = ? WHERE id = ?',
        params: [group.name, group.description, group.icon, group.id],
      },
    ]);
    return this.refreshed(saved);
  }

  async remove(id: string): Promise<Result<void>> {
    return this.refreshed(await this.storage.run('DELETE FROM movement_group WHERE id = ?', id));
  }

  /** Forgets what was read, so the next `all()` sees the change. */
  private refreshed(result: Result<void>): Result<void> {
    this.cached = undefined;
    return result;
  }
}
