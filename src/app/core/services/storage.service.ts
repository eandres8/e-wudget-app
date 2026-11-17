import { Injectable } from '@angular/core';

import { appDatabase } from '@src/app/core/gateways/app.database.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

type Param = string | number | null;

/** The only way into the app's SQLite database. Answers with a `Result`, never throws. */
@Injectable()
export class StorageService {
  all<T>(sql: string, ...params: Param[]): Promise<Result<T[]>> {
    return attempt(async () => (await appDatabase.ready()).getAllAsync<T>(sql, ...params));
  }

  first<T>(sql: string, ...params: Param[]): Promise<Result<T | null>> {
    return attempt(async () => (await appDatabase.ready()).getFirstAsync<T>(sql, ...params));
  }

  run(sql: string, ...params: Param[]): Promise<Result<void>> {
    return attempt(async () => {
      await (await appDatabase.ready()).runAsync(sql, ...params);
    });
  }

  /** Runs every statement in one transaction: all of them are kept, or none. */
  transaction(statements: readonly { sql: string; params: readonly Param[] }[]): Promise<Result<void>> {
    return attempt(async () => {
      const db = await appDatabase.ready();
      await db.withTransactionAsync(async () => {
        for (const { sql, params } of statements) await db.runAsync(sql, ...params);
      });
    });
  }
}
