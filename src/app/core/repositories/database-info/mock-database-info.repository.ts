import { Injectable } from '@angular/core';

import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** A fixed database summary, for tests and previews. */
@Injectable()
export class MockDatabaseInfoRepository extends DatabaseInfoRepository {
  /** The alias the summary reports; the default is what an install without alias shows. */
  alias = DatabaseAlias.default;

  async read(): Promise<Result<DatabaseInfo>> {
    return Result.ok(new DatabaseInfo(this.alias.fileName, 151_552, 3, 5, 24, 4));
  }
}
