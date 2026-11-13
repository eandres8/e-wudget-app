import { Injectable } from '@angular/core';

import { appDatabase } from '../../shared/persistence/app.database.ts';
import { Place } from '../domain/place.ts';
import { PlaceRepository } from '../domain/place.repository.ts';

interface PlaceRow {
  id: string;
  name: string;
  description: string;
  icon: string;
}

/** Places kept in the app's SQLite database. */
@Injectable()
export class SqlitePlaceRepository extends PlaceRepository {
  async all(): Promise<readonly Place[]> {
    const db = await appDatabase.ready();
    const rows = await db.getAllAsync<PlaceRow>('SELECT * FROM place ORDER BY name');
    return rows.map((row) => new Place(row.id, row.name, row.description, row.icon));
  }
}
