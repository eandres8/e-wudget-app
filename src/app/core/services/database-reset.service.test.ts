import { Injector } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { NoopDatabaseFileService } from '@src/app/core/services/database-file/noop-database-file.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

class FailingFileService extends DatabaseFileService {
  async remove(): Promise<Result<void>> {
    return Result.fail(new Error('locked'));
  }
}

const setup = (files: typeof DatabaseFileService | (new () => DatabaseFileService) = NoopDatabaseFileService) => {
  const injector = Injector.create({
    providers: [
      { provide: DatabaseFileService, useClass: files as new () => DatabaseFileService },
      { provide: StorageService, useClass: StorageService, deps: [] },
      { provide: DatabaseGeneration, useClass: DatabaseGeneration, deps: [] },
      { provide: DatabaseResetService, useClass: DatabaseResetService, deps: [] },
    ],
  });
  return {
    reset: injector.get(DatabaseResetService),
    storage: injector.get(StorageService),
    generation: injector.get(DatabaseGeneration),
  };
};

const countTags = async (storage: StorageService) => {
  const row = await storage.first<{ n: number }>('SELECT COUNT(*) AS n FROM movement_tag WHERE is_system = 0');
  return row.isOk ? row.data?.n : undefined;
};
const addTag = (storage: StorageService) =>
  storage.run("INSERT INTO movement_tag (id, name, description, icon) VALUES ('a', 'Casa', '', 'home')");

test('a reset empties the data and bumps the generation', async () => {
  const { reset, storage, generation } = setup();
  await addTag(storage);

  const result = await reset.reset();

  expect(result.isOk).toBe(true);
  expect(await countTags(storage)).toBe(0);
  expect(generation.value()).toBe(1);
});

test('a reset leaves the three system tags in the new database', async () => {
  const { reset, storage } = setup();
  await addTag(storage);

  await reset.reset();

  const row = await storage.first<{ n: number }>('SELECT COUNT(*) AS n FROM movement_tag WHERE is_system = 1');
  expect(row.isOk && row.data?.n).toBe(3);
});

test('when the file cannot be removed the result fails, the generation stays and the database still answers', async () => {
  const { reset, storage, generation } = setup(FailingFileService);
  await addTag(storage);

  const result = await reset.reset();

  expect(result.isOk).toBe(false);
  expect(generation.value()).toBe(0);
  // The in-memory database is new on every open, so only the reopened handle answers; what matters here is that it does.
  expect((await addTag(storage)).isOk).toBe(true);
});

test('a reset leaves no alias and no profile behind', async () => {
  const { reset, storage } = setup();
  await storage.run("INSERT INTO app_setting (key, value) VALUES ('database_alias', 'Mi-Casa')");
  await storage.run("INSERT OR REPLACE INTO profile (id, full_name) VALUES (1, 'Ana')");

  const result = await reset.reset();

  expect(result.isOk).toBe(true);
  const alias = await storage.first("SELECT value FROM app_setting WHERE key = 'database_alias'");
  const profile = await storage.first('SELECT full_name FROM profile');
  expect(alias.isOk && alias.data).toBeFalsy();
  expect(profile.isOk && profile.data).toBeFalsy();
});
