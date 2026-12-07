import { Injectable } from '@angular/core';

import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Stands in for the device's file in tests, where the in-memory database is new on every open. */
@Injectable()
export class NoopDatabaseFileService extends DatabaseFileService {
  async remove(): Promise<Result<void>> {
    return Result.ok(undefined);
  }
}
