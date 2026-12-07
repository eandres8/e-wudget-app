import { Injectable, inject } from '@angular/core';

import { DATABASE_NAME } from '@src/app/database/app.database.ts';
import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

interface Summary {
  size_bytes: number;
  groups: number;
  services: number;
  movements: number;
  schema_version: number;
}

/** The summary of the app's SQLite database, read on every call: the counts change with each movement. */
@Injectable()
export class SqliteDatabaseInfoRepository extends DatabaseInfoRepository {
  private readonly storage = inject(StorageService);

  async read(): Promise<Result<DatabaseInfo>> {
    const row = await this.storage.first<Summary>(
      `SELECT
        (SELECT page_count FROM pragma_page_count) * (SELECT page_size FROM pragma_page_size) AS size_bytes,
        (SELECT COUNT(*) FROM movement_group) AS groups,
        (SELECT COUNT(*) FROM monthly_service) AS services,
        (SELECT COUNT(*) FROM movement) AS movements,
        (SELECT user_version FROM pragma_user_version) AS schema_version`,
    );
    if (!row.isOk) return row;
    if (!row.data) return Result.fail(new Error('No se pudo leer la base de datos'));

    const { size_bytes, groups, services, movements, schema_version } = row.data;
    return Result.ok(new DatabaseInfo(DATABASE_NAME, size_bytes, groups, services, movements, schema_version));
  }
}
