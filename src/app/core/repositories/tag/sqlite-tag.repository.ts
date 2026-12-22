import { Injectable, inject } from '@angular/core';

import type { Tag } from '@src/app/core/entities/tag.ts';
import { toTag, type TagModel } from '@src/app/core/models/tag.model.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Tags kept in the app's SQLite database. They rarely change, so they are read once. */
@Injectable()
export class SqliteTagRepository extends TagRepository {
  private readonly storage = inject(StorageService);
  private readonly generation = inject(DatabaseGeneration);
  private cached: readonly Tag[] | undefined;
  /** The generation the cache was read in: a recreated database makes it stale. */
  private cachedIn = 0;

  async all(): Promise<Result<readonly Tag[]>> {
    if (this.cached && this.cachedIn === this.generation.value()) return Result.ok(this.cached);

    const rows = await this.storage.all<TagModel>(
      'SELECT * FROM movement_tag ORDER BY is_system, name',
    );
    if (!rows.isOk) return rows;

    this.cached = rows.data.map(toTag);
    this.cachedIn = this.generation.value();
    return Result.ok(this.cached);
  }

  async add(tag: Tag): Promise<Result<void>> {
    const saved = await this.storage.run(
      'INSERT INTO movement_tag (id, name, description, icon, is_system) VALUES (?, ?, ?, ?, 0)',
      tag.id,
      tag.name,
      tag.description,
      tag.icon,
    );
    return this.refreshed(saved);
  }

  /** Movements point at the tag by id, so a rename needs no change to them. */
  async update(tag: Tag): Promise<Result<void>> {
    const saved = await this.storage.run(
      'UPDATE movement_tag SET name = ?, description = ?, icon = ? WHERE id = ? AND is_system = 0',
      tag.name,
      tag.description,
      tag.icon,
      tag.id,
    );
    return this.refreshed(saved);
  }

  /**
   * The links go first and explicitly: the foreign key's cascade is not relied on, since nothing
   * guarantees foreign keys are enforced.
   */
  async remove(id: string): Promise<Result<void>> {
    const saved = await this.storage.transaction([
      {
        sql: `DELETE FROM movement_tag_link
              WHERE tag_id = ? AND tag_id IN (SELECT id FROM movement_tag WHERE is_system = 0)`,
        params: [id],
      },
      { sql: 'DELETE FROM movement_tag WHERE id = ? AND is_system = 0', params: [id] },
    ]);
    return this.refreshed(saved);
  }

  /** Forgets what was read, so the next `all()` sees the change. */
  private refreshed(result: Result<void>): Result<void> {
    this.cached = undefined;
    return result;
  }
}
