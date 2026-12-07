import { Injectable } from '@angular/core';

import { appDatabase } from '@src/app/database/app.database.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

type Param = string | number | null;

/** The only way into the app's SQLite database. Answers with a `Result`, never throws. */
@Injectable()
export class StorageService {
  /** Set while `recreate` runs: every query waits for it, so none reopens the file mid-cycle. */
  private pending: Promise<unknown> | undefined;

  all<T>(sql: string, ...params: Param[]): Promise<Result<T[]>> {
    return attempt(async () => (await this.ready()).getAllAsync<T>(sql, ...params));
  }

  first<T>(sql: string, ...params: Param[]): Promise<Result<T | null>> {
    return attempt(async () => (await this.ready()).getFirstAsync<T>(sql, ...params));
  }

  run(sql: string, ...params: Param[]): Promise<Result<void>> {
    return attempt(async () => {
      await (await this.ready()).runAsync(sql, ...params);
    });
  }

  /** Runs every statement in one transaction: all of them are kept, or none. */
  transaction(statements: readonly { sql: string; params: readonly Param[] }[]): Promise<Result<void>> {
    return attempt(async () => {
      const db = await this.ready();
      await db.withTransactionAsync(async () => {
        for (const { sql, params } of statements) await db.runAsync(sql, ...params);
      });
    });
  }

  /**
   * Closes the database, runs `remove` (which deletes its file) and opens it again, which migrates
   * a missing file from version 0. The database is reopened even if `remove` fails, so the app
   * keeps answering. Queries made meanwhile wait and then see the new database.
   */
  recreate(remove: () => Promise<void>): Promise<Result<void>> {
    const cycle = attempt(async () => {
      try {
        await appDatabase.close();
        await remove();
      } finally {
        await appDatabase.ready();
      }
    });
    this.pending = cycle;
    const clear = () => {
      if (this.pending === cycle) this.pending = undefined;
    };
    void cycle.then(clear, clear);
    return cycle;
  }

  private async ready() {
    while (this.pending) await this.pending;
    return appDatabase.ready();
  }
}
