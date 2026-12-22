import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';
import { migrations } from '@src/app/database/migrations/index.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const currentVersion = migrations[migrations.length - 1].to;
const insertTag = (storage: StorageService) =>
  storage.run("INSERT INTO movement_tag (id, name, description, icon) VALUES ('a', 'Casa', '', 'home')");
const countTags = async (storage: StorageService) => {
  const row = await storage.first<{ n: number }>('SELECT COUNT(*) AS n FROM movement_tag WHERE is_system = 0');
  return row.isOk ? row.data?.n : undefined;
};

test('recreate leaves an empty database at the current schema version', async () => {
  const storage = new StorageService();
  await insertTag(storage);

  const result = await storage.recreate(async () => undefined);

  expect(result.isOk).toBe(true);
  expect(await countTags(storage)).toBe(0);
  const version = await storage.first<{ user_version: number }>('SELECT user_version FROM pragma_user_version');
  expect(version.isOk && version.data?.user_version).toBe(currentVersion);
});

test('a query made during recreate finishes afterwards and sees the new database', async () => {
  const storage = new StorageService();
  await insertTag(storage);

  const recreating = storage.recreate(() => new Promise((resolve) => setTimeout(resolve, 10)));
  const counted = countTags(storage);

  await recreating;
  expect(await counted).toBe(0);
});

test('if remove fails the result fails and the database still answers', async () => {
  const storage = new StorageService();

  const result = await storage.recreate(async () => {
    throw new Error('disk');
  });

  expect(result.isOk).toBe(false);
  expect((await insertTag(storage)).isOk).toBe(true);
});
