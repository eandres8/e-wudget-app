import { Injectable, inject } from '@angular/core';

import type { Place } from '@src/app/core/entities/place.ts';
import { toPlace, type PlaceModel } from '@src/app/core/models/place.model.ts';
import { PlaceRepository } from '@src/app/core/repositories/place.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Places kept in the app's SQLite database. They rarely change, so they are read once. */
@Injectable()
export class SqlitePlaceRepository extends PlaceRepository {
  private readonly storage = inject(StorageService);
  private cached: readonly Place[] | undefined;

  async all(): Promise<Result<readonly Place[]>> {
    if (this.cached) return Result.ok(this.cached);

    const rows = await this.storage.all<PlaceModel>('SELECT * FROM place ORDER BY name');
    if (!rows.isOk) return rows;

    this.cached = rows.data.map(toPlace);
    return Result.ok(this.cached);
  }
}
