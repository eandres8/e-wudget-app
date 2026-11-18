import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { appDatabase } from '@src/app/core/gateways/app.database.ts';
import { SqliteServiceRepository } from '@src/app/core/repositories/service/sqlite-service.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const repository = () =>
  runInInjectionContext(Injector.create({ providers: [StorageService] }), () => new SqliteServiceRepository());

const namesOf = async (repo: SqliteServiceRepository) => {
  const all = await repo.all();
  return all.isOk ? all.data.map((service) => service.name) : [];
};

test('adds, updates and removes a service, and reads the change back', async () => {
  const repo = repository();
  expect(await namesOf(repo)).toEqual([]);

  await repo.add(new MonthlyService('agua', 'Agua', 'water_drop'));
  expect(await namesOf(repo)).toEqual(['Agua']);

  await repo.update(new MonthlyService('agua', 'Acueducto', 'water_drop'));
  expect(await namesOf(repo)).toEqual(['Acueducto']);

  await repo.remove('agua');
  expect(await namesOf(repo)).toEqual([]);
});
