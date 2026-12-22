import { Injectable, inject } from '@angular/core';

import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import { DATABASE_ALIAS_KEY } from '@src/app/core/repositories/setup/sqlite-setup.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

interface Summary {
  size_bytes: number;
  tags: number;
  services: number;
  movements: number;
  schema_version: number;
  alias: string | null;
}

/** The summary of the app's SQLite database, read on every call: the counts change with each movement. */
@Injectable()
export class SqliteDatabaseInfoRepository extends DatabaseInfoRepository {
  private readonly storage = inject(StorageService);

  async read(): Promise<Result<DatabaseInfo>> {
    const row = await this.storage.first<Summary>(
      `SELECT
        (SELECT page_count FROM pragma_page_count) * (SELECT page_size FROM pragma_page_size) AS size_bytes,
        (SELECT COUNT(*) FROM movement_tag WHERE is_system = 0) AS tags,
        (SELECT COUNT(*) FROM monthly_service) AS services,
        (SELECT COUNT(*) FROM movement) AS movements,
        (SELECT user_version FROM pragma_user_version) AS schema_version,
        (SELECT value FROM app_setting WHERE key = ?) AS alias`,
      DATABASE_ALIAS_KEY,
    );
    if (!row.isOk) return row;
    if (!row.data) return Result.fail(new Error('No se pudo leer la base de datos'));

    const { size_bytes, tags, services, movements, schema_version, alias } = row.data;
    const fileName = alias ? `${alias}.db` : DatabaseAlias.default.fileName;
    return Result.ok(new DatabaseInfo(fileName, size_bytes, tags, services, movements, schema_version));
  }
}
