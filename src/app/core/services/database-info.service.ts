import { Injectable, inject } from '@angular/core';

import type { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the local database holds, for the settings. Answers with a `Result`. */
@Injectable()
export class DatabaseInfoService {
  private readonly repository = inject(DatabaseInfoRepository);

  info(): Promise<Result<DatabaseInfo>> {
    return this.repository.read();
  }
}
