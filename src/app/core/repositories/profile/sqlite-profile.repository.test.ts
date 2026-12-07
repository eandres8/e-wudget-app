import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { SqliteProfileRepository } from '@src/app/core/repositories/profile/sqlite-profile.repository.ts';
import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { NoopDatabaseFileService } from '@src/app/core/services/database-file/noop-database-file.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let injector: Injector;
beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
  injector = Injector.create({
    providers: [
      StorageService,
      DatabaseGeneration,
      DatabaseResetService,
      { provide: DatabaseFileService, useClass: NoopDatabaseFileService },
    ],
  });
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

test('forgets the profile it cached when the database is reset', async () => {
  const storage = injector.get(StorageService);
  const repo = runInInjectionContext(injector, () => new SqliteProfileRepository());
  await storage.run("INSERT INTO profile (id, full_name) VALUES (1, 'Ana Pérez')");
  const before = await repo.current();
  expect(before.isOk && before.data.fullName).toBe('Ana Pérez');

  await injector.get(DatabaseResetService).reset();

  const after = await repo.current();
  expect(after.isOk).toBe(false);
});
