import { Injectable } from '@angular/core';
import { deleteDatabaseAsync } from 'expo-sqlite';

import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** `DatabaseFileService` over `expo-sqlite`. */
@Injectable()
export class ExpoDatabaseFileService extends DatabaseFileService {
  remove(name: string): Promise<Result<void>> {
    return attempt(() => deleteDatabaseAsync(name));
  }
}
