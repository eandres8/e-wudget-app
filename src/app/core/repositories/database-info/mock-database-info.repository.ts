import { Injectable } from '@angular/core';

import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** A fixed database summary, for tests and previews. */
@Injectable()
export class MockDatabaseInfoRepository extends DatabaseInfoRepository {
  async read(): Promise<Result<DatabaseInfo>> {
    return Result.ok(new DatabaseInfo('ewudget.db', 151_552, 3, 5, 24, 4));
  }
}
