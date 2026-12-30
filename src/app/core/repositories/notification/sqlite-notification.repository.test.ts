import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { SqliteNotificationRepository } from '@src/app/core/repositories/notification/sqlite-notification.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { moment } from '@src/app/core/utils/calendar.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

const NONE = { added: [], updated: [], removedIds: [] };
let restore: () => void;
let storage: StorageService;
let repository: SqliteNotificationRepository;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  storage = injector.get(StorageService);
  repository = runInInjectionContext(injector, () => new SqliteNotificationRepository());
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const due = (id: string, pesos = 1000, day = 20) => {
  const made = AppNotification.serviceDue(
    { id, occurredAt: new Date(day), isRead: false },
    {
      serviceId: 'luz',
      serviceName: 'Luz',
      icon: 'bolt',
      dueDate: moment({ year: 2026, month: 12, day }),
      estimatedAmount: Money.of(pesos),
    },
  );
  if (!made.isOk) throw made.error;
  return made.data;
};

const read = async () => {
  const all = await repository.all();
  if (!all.isOk) throw all.error;
  return all.data;
};

test('adds, updates and removes in one go', async () => {
  await repository.apply({ ...NONE, added: [due('a'), due('b')] });

  await repository.apply({ added: [due('c')], updated: [due('a', 2000)], removedIds: ['b'] });

  const all = await read();
  expect(all.map(({ id }) => id)).toEqual(['a', 'c']);
  expect(all[0].content).toMatchObject({ estimatedAmount: Money.of(2000) });
});

test('an update keeps that it was read and when it arrived', async () => {
  await repository.apply({ ...NONE, added: [due('a')] });
  await repository.markRead('a');

  await repository.apply({ ...NONE, updated: [due('a', 2000, 24)] });

  const [updated] = await read();
  expect([updated.isRead, updated.occurredAt]).toEqual([true, new Date(20)]);
  expect(updated.eventOn).toEqual(moment({ year: 2026, month: 12, day: 24 }));
});

test('when one change fails none is kept', async () => {
  await repository.apply({ ...NONE, added: [due('a')] });
  const db = await appDatabase.ready();
  await db.execAsync(`CREATE TRIGGER refuse BEFORE INSERT ON notification BEGIN SELECT RAISE(ABORT, 'no'); END;`);

  const applied = await repository.apply({ added: [due('b')], updated: [], removedIds: ['a'] });

  expect(applied.isOk).toBe(false);
  expect((await read()).map(({ id }) => id)).toEqual(['a']);
});

test('an unreadable row is logged and left out, and can be written again', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await repository.apply({ ...NONE, added: [due('a'), due('b')] });
  await storage.run(`UPDATE notification SET content = '{' WHERE id = 'a'`);

  expect((await read()).map(({ id }) => id)).toEqual(['b']);
  expect(error).toHaveBeenCalledTimes(1);

  expect((await repository.apply({ ...NONE, added: [due('a')] })).isOk).toBe(true);
  expect(await read()).toHaveLength(2);
  error.mockRestore();
});

test('clears every notification', async () => {
  await repository.apply({ ...NONE, added: [due('a'), due('b')] });

  await repository.clear();

  expect(await read()).toEqual([]);
});
