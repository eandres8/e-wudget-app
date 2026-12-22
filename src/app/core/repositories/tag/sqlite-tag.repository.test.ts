import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { LOAN_TAG } from '@src/app/core/constants/system-tags.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { appDatabase } from '@src/app/database/app.database.ts';
import { SqliteTagRepository } from '@src/app/core/repositories/tag/sqlite-tag.repository.ts';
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

const repository = () => runInInjectionContext(injector(), () => new SqliteTagRepository());
const storage = () => runInInjectionContext(injector(), () => new StorageService());

const finca = (name = 'Finca', icon = 'cottage') => new Tag('finca', name, 'Etiqueta personalizada', icon);

/** The names of the user's own tags. */
const namesOf = async (repo: SqliteTagRepository) => {
  const all = await repo.all();
  return all.isOk ? all.data.filter((tag) => !tag.isSystem).map((tag) => tag.name) : [];
};

const movement = (id: string) =>
  `INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at)
   VALUES ('${id}', 'Luz', 10, 'expense', '', 'bolt', 1)`;

const link = (movementId: string, tagId: string, position = 0) =>
  `INSERT INTO movement_tag_link (movement_id, tag_id, position) VALUES ('${movementId}', '${tagId}', ${position})`;

test('lists the system tags after the user\'s, with no user tag in a new database', async () => {
  const all = await repository().all();
  expect(all.isOk && all.data.map((tag) => [tag.name, tag.isSystem])).toEqual([
    ['Cuota', true],
    ['Préstamos', true],
    ['Tarjeta de Crédito', true],
  ]);
});

test('adds, updates and removes a tag, and reads the change back', async () => {
  const repo = repository();
  expect(await namesOf(repo)).toEqual([]);

  await repo.add(finca());
  expect(await namesOf(repo)).toEqual(['Finca']);

  await repo.update(finca('Finca Campestre', 'store'));
  expect(await namesOf(repo)).toEqual(['Finca Campestre']);

  await repo.remove('finca');
  expect(await namesOf(repo)).toEqual([]);
});

test('a rename shows in the movements without rewriting them', async () => {
  const repo = repository();
  const db = storage();
  await repo.add(finca());
  await db.run(movement('m1'));
  await db.run(link('m1', 'finca'));

  await repo.update(finca('Finca Campestre'));

  const rows = await db.all(
    `SELECT t.name FROM movement_tag_link l JOIN movement_tag t ON t.id = l.tag_id WHERE l.movement_id = 'm1'`,
  );
  expect(rows.isOk && rows.data).toEqual([{ name: 'Finca Campestre' }]);
});

test('deleting a tag keeps its movements and their other tags', async () => {
  const repo = repository();
  const db = storage();
  await repo.add(finca());
  await repo.add(new Tag('casa', 'Casa', '', 'home'));
  await db.run(movement('m1'));
  await db.run(link('m1', 'finca', 0));
  await db.run(link('m1', 'casa', 1));

  await repo.remove('finca');

  const links = await db.all('SELECT tag_id FROM movement_tag_link WHERE movement_id = ?', 'm1');
  expect(links.isOk && links.data).toEqual([{ tag_id: 'casa' }]);
  const count = await db.first('SELECT COUNT(*) AS total FROM movement');
  expect(count.isOk && count.data).toEqual({ total: 1 });
});

test('a system tag is neither edited nor deleted', async () => {
  const repo = repository();
  const db = storage();
  await db.run(movement('m1'));
  await db.run(link('m1', LOAN_TAG.id));

  await repo.update(new Tag(LOAN_TAG.id, 'Deudas', 'x', 'home'));
  await repo.remove(LOAN_TAG.id);

  const all = await repo.all();
  expect(all.isOk && all.data.find((tag) => tag.id === LOAN_TAG.id)?.name).toBe('Préstamos');
  const links = await db.all('SELECT tag_id FROM movement_tag_link');
  expect(links.isOk && links.data).toEqual([{ tag_id: LOAN_TAG.id }]);
});

test('forgets what it cached when the database is reset', async () => {
  const repo = repository();
  const reset = injector().get(DatabaseResetService);
  await repo.add(finca());
  expect(await namesOf(repo)).toEqual(['Finca']);

  await reset.reset();

  expect(await namesOf(repo)).toEqual([]);
  const all = await repo.all();
  expect(all.isOk && all.data.filter((tag) => tag.isSystem)).toHaveLength(3);
});
