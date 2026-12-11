import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { appDatabase } from '@src/app/database/app.database.ts';
import { SqliteDatabaseInfoRepository } from '@src/app/core/repositories/database-info/sqlite-database-info.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const injector = () => Injector.create({ providers: [StorageService] });

test('counts what each table holds and falls back to ewudget.db without an alias', async () => {
  const storage = runInInjectionContext(injector(), () => new StorageService());
  const repo = runInInjectionContext(injector(), () => new SqliteDatabaseInfoRepository());
  await storage.run("INSERT INTO movement_group (id, name, description, icon) VALUES ('a', 'Casa', '', 'home')");
  await storage.run("INSERT INTO monthly_service (id, name, icon) VALUES ('s1', 'Luz', 'bolt')");
  await storage.run("INSERT INTO monthly_service (id, name, icon) VALUES ('s2', 'Agua', 'water_drop')");

  const info = await repo.read();

  expect(info.isOk).toBe(true);
  if (!info.isOk) return;
  expect(info.data.fileName).toBe('ewudget.db');
  expect([info.data.groups, info.data.services, info.data.movements]).toEqual([1, 2, 0]);
  expect(info.data.sizeBytes).toBeGreaterThanOrEqual(0);
});

test('reports the alias the user chose, plus .db', async () => {
  const storage = runInInjectionContext(injector(), () => new StorageService());
  const repo = runInInjectionContext(injector(), () => new SqliteDatabaseInfoRepository());
  await storage.run("INSERT INTO app_setting (key, value) VALUES ('database_alias', 'Mi-Casa')");

  const info = await repo.read();

  expect(info.isOk && info.data.fileName).toBe('Mi-Casa.db');
});
