import { Injectable, inject } from '@angular/core';

import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { DATABASE_NAME } from '@src/app/database/app.database.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Deletes the database file and starts a new one, then tells everything that cached the old one. */
@Injectable()
export class DatabaseResetService {
  private readonly storage = inject(StorageService);
  private readonly files = inject(DatabaseFileService);
  private readonly generation = inject(DatabaseGeneration);

  async reset(): Promise<Result<void>> {
    const recreated = await this.storage.recreate(async () => {
      const removed = await this.files.remove(DATABASE_NAME);
      if (!removed.isOk) throw removed.error;
    });
    if (!recreated.isOk) return recreated;

    this.generation.bump();
    return Result.ok(undefined);
  }
}
