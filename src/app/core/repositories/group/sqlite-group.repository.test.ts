import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { Group } from '@src/app/core/entities/group.ts';
import { appDatabase } from '@src/app/database/app.database.ts';
import { SqliteGroupRepository } from '@src/app/core/repositories/group/sqlite-group.repository.ts';
import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { NoopDatabaseFileService } from '@src/app/core/services/database-file/noop-database-file.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const providers = [
  StorageService,
  DatabaseGeneration,
  DatabaseResetService,
  { provide: DatabaseFileService, useClass: NoopDatabaseFileService },
];
let current: Injector;
beforeEach(() => (current = Injector.create({ providers })));
const injector = () => current;

const repository = () => runInInjectionContext(injector(), () => new SqliteGroupRepository());

const namesOf = async (repo: SqliteGroupRepository) => {
  const all = await repo.all();
  return all.isOk ? all.data.map((group) => group.name) : [];
};

test('adds, updates and removes a group, and reads the change back', async () => {
  const repo = repository();
  expect(await namesOf(repo)).toEqual([]);

  await repo.add(new Group('finca', 'Finca', 'Grupo personalizado', 'cottage'));
  expect(await namesOf(repo)).toEqual(['Finca']);

  await repo.update(new Group('finca', 'Finca Campestre', 'Grupo personalizado', 'store'));
  expect(await namesOf(repo)).toEqual(['Finca Campestre']);

  await repo.remove('finca');
  expect(await namesOf(repo)).toEqual([]);
});

test('renames the movements of a renamed group', async () => {
  const storage = runInInjectionContext(injector(), () => new StorageService());
  const repo = repository();
  await repo.add(new Group('finca', 'Finca', 'Grupo personalizado', 'cottage'));
  await storage.run(
    "INSERT INTO movement (id, concept, amount, kind, group_name, detail, icon, occurred_at) VALUES ('m1', 'Luz', 10, 'expense', 'Finca', '', 'bolt', 1)",
  );

  await repo.update(new Group('finca', 'Finca Campestre', 'Grupo personalizado', 'cottage'));

  const row = await storage.first<{ group_name: string }>('SELECT group_name FROM movement WHERE id = ?', 'm1');
  expect(row.isOk && row.data?.group_name).toBe('Finca Campestre');
});

test('forgets what it cached when the database is reset', async () => {
  const repo = repository();
  const reset = injector().get(DatabaseResetService);
  await repo.add(new Group('finca', 'Finca', 'Grupo personalizado', 'cottage'));
  expect(await namesOf(repo)).toEqual(['Finca']);

  await reset.reset();

  expect(await namesOf(repo)).toEqual([]);
});
