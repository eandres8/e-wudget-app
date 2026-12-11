import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { Group } from '@src/app/core/entities/group.ts';
import { appDatabase } from '@src/app/database/app.database.ts';
import { SqliteSetupRepository } from '@src/app/core/repositories/setup/sqlite-setup.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const repository = () =>
  runInInjectionContext(Injector.create({ providers: [StorageService] }), () => new SqliteSetupRepository());

const aliasOf = (raw: string): DatabaseAlias => {
  const alias = DatabaseAlias.create(raw);
  if (!alias.isOk) throw alias.error;
  return alias.data;
};

const setupOf = (groups: Group[], services: MonthlyService[]): InitialSetup => {
  const setup = InitialSetup.create(new UserProfile('Ana'), aliasOf('Mi Casa'), groups, services);
  if (!setup.isOk) throw setup.error;
  return setup.data;
};

test('is not completed on a fresh database', async () => {
  const completed = await repository().isCompleted();
  expect(completed.isOk && completed.data).toBe(false);
});

test('stores the groups, the services and the flag together', async () => {
  const repo = repository();
  const stored = await repo.complete(
    setupOf(
      [new Group('mi-casa', 'Mi Casa', 'Residencia', 'home')],
      [new MonthlyService('agua', 'Agua', 'water_drop')],
    ),
  );
  expect(stored.isOk).toBe(true);

  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT id FROM movement_group')).toEqual([{ id: 'mi-casa' }]);
  expect(await db.getAllAsync('SELECT id FROM monthly_service')).toEqual([{ id: 'agua' }]);
  const completed = await repo.isCompleted();
  expect(completed.isOk && completed.data).toBe(true);
});

test('stores the profile and the alias with them', async () => {
  const repo = repository();
  await repo.complete(setupOf([new Group('mi-casa', 'Mi Casa', 'Residencia', 'home')], []));

  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT id, full_name FROM profile')).toEqual([{ id: 1, full_name: 'Ana' }]);
  expect(await db.getFirstAsync("SELECT value FROM app_setting WHERE key = 'database_alias'")).toEqual({
    value: 'Mi-Casa',
  });
});

test('keeps nothing when one statement fails', async () => {
  const db = await appDatabase.ready();
  await db.runAsync("INSERT INTO movement_group VALUES ('mi-casa', 'Otra', 'd', 'home')");

  const repo = repository();
  const stored = await repo.complete(
    setupOf([new Group('mi-casa', 'Mi Casa', 'Residencia', 'home')], []),
  );

  expect(stored.isOk).toBe(false);
  expect(await db.getAllAsync('SELECT * FROM app_setting')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM profile')).toEqual([]);
  const completed = await repo.isCompleted();
  expect(completed.isOk && completed.data).toBe(false);
});

test('migrates a database left at version 2 by the seeding step', async () => {
  const db = await appDatabase.ready();
  await db.execAsync(`
    DROP TABLE app_setting;
    DROP TABLE monthly_service;
    PRAGMA user_version = 2;
    INSERT INTO movement_group VALUES ('home', 'Mi Casa', 'Residencia', 'home');
  `);
  await appDatabase.close();

  const completed = await repository().isCompleted();
  expect(completed.isOk && completed.data).toBe(false);
});
