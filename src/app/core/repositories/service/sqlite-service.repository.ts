import { Injectable, inject } from '@angular/core';

import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import {
  toMonthlyService,
  type MonthlyServiceModel,
} from '@src/app/core/models/monthly-service.model.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Monthly services kept in the app's SQLite database. They rarely change, so they are read once. */
@Injectable()
export class SqliteServiceRepository extends ServiceRepository {
  private readonly storage = inject(StorageService);
  private readonly generation = inject(DatabaseGeneration);
  private cached: readonly MonthlyService[] | undefined;
  /** The generation the cache was read in: a recreated database makes it stale. */
  private cachedIn = 0;

  async all(): Promise<Result<readonly MonthlyService[]>> {
    if (this.cached && this.cachedIn === this.generation.value()) return Result.ok(this.cached);

    const rows = await this.storage.all<MonthlyServiceModel>(
      'SELECT * FROM monthly_service ORDER BY name',
    );
    if (!rows.isOk) return rows;

    this.cached = rows.data.map(toMonthlyService);
    this.cachedIn = this.generation.value();
    return Result.ok(this.cached);
  }

  async add(service: MonthlyService): Promise<Result<void>> {
    return this.refreshed(
      await this.storage.run(
        'INSERT INTO monthly_service (id, name, icon) VALUES (?, ?, ?)',
        service.id,
        service.name,
        service.icon,
      ),
    );
  }

  async update(service: MonthlyService): Promise<Result<void>> {
    return this.refreshed(
      await this.storage.run(
        'UPDATE monthly_service SET name = ?, icon = ? WHERE id = ?',
        service.name,
        service.icon,
        service.id,
      ),
    );
  }

  async remove(id: string): Promise<Result<void>> {
    return this.refreshed(await this.storage.run('DELETE FROM monthly_service WHERE id = ?', id));
  }

  /** Forgets what was read, so the next `all()` sees the change. */
  private refreshed(result: Result<void>): Result<void> {
    this.cached = undefined;
    return result;
  }
}
