import { Database, type Migration } from '@ng-native/expo/database';
import { memoryDatabase, type MemoryDatabase } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';

import { migrations } from '@src/app/database/migrations/index.ts';

const latest = migrations[migrations.length - 1].to;

const versionOf = async (db: MemoryDatabase) =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;

/** Opens `db` through the engine. A failed open closes the database it was given; the stand-in
 * ignores that so the test can still look at what the failure left behind. */
const openOn = (db: MemoryDatabase, steps: readonly Migration[] = migrations) =>
  new Database(() => Promise.resolve({ ...db, closeAsync: async () => {} }), steps).ready();

/** A database left at `version`, as an older install of the app would have it, with `seed` inside. */
const databaseAt = async (version: number, seed: string): Promise<MemoryDatabase> => {
  const db = memoryDatabase();
  for (const step of migrations.filter((migration) => migration.to <= version)) {
    await step.up(db);
  }
  await db.execAsync(`PRAGMA user_version = ${version}`);
  await db.execAsync(seed);
  return db;
};

test('versions run 1, 2, 3, … with no gaps or repeats', () => {
  expect(migrations.map((migration) => migration.to)).toEqual(
    migrations.map((_, index) => index + 1),
  );
});

test('a new install applies every migration and records the last version', async () => {
  const db = memoryDatabase();
  await openOn(db);
  expect(await versionOf(db)).toBe(latest);
});

test('a database already up to date runs no migration', async () => {
  const db = memoryDatabase();
  await openOn(db);
  const ups = migrations.map((migration) => vi.spyOn(migration, 'up'));
  await openOn(db);
  ups.forEach((up) => expect(up).not.toHaveBeenCalled());
  ups.forEach((up) => up.mockRestore());
  expect(await versionOf(db)).toBe(latest);
});

test('an old install applies only the missing migrations', async () => {
  const db = await databaseAt(3, '');
  const ups = migrations.map((migration) => vi.spyOn(migration, 'up'));
  await openOn(db);
  expect(ups.map((up) => up.mock.calls.length)).toEqual([0, 0, 0, 1, 1, 1, 1, 1, 1, 1]);
  ups.forEach((up) => up.mockRestore());
  expect(await versionOf(db)).toBe(latest);
});

const movement = (place: string) =>
  `INSERT INTO movement (id, concept, amount, kind, place, detail, icon, occurred_at)
   VALUES ('m1', 'Mercado', 5000, 'expense', '${place}', 'semana', 'cart', 1700000000000);`;

test.each([
  ['1', 1],
  ['2', 2],
  ['3', 3],
])('upgrades a version %s database keeping movements, each linked to the tag of its place', async (_, version) => {
  const db = await databaseAt(
    version,
    `INSERT INTO place VALUES ('trip', 'Viaje', 'Lugar personalizado', 'flight'); ${movement('trip')}`,
  );
  await openOn(db);

  const row = await db.getFirstAsync<{ concept: string; amount: number }>(
    'SELECT concept, amount FROM movement WHERE id = ?',
    'm1',
  );
  expect(row?.concept).toBe('Mercado');
  expect(row?.amount).toBe(5000);

  const tags = await db.getAllAsync<{ id: string; name: string; is_system: number }>(
    `SELECT t.id, t.name, t.is_system FROM movement_tag_link l
       JOIN movement_tag t ON t.id = l.tag_id WHERE l.movement_id = 'm1'`,
  );
  expect(tags).toEqual([{ id: 'trip', name: 'Viaje', is_system: 0 }]);
  expect(await versionOf(db)).toBe(latest);
});

test('a movement that stored the place name is linked by name', async () => {
  const db = await databaseAt(
    3,
    `INSERT INTO place VALUES ('trip', 'Viaje', 'Lugar personalizado', 'flight'); ${movement('Viaje')}`,
  );
  await openOn(db);
  expect(await db.getAllAsync(`SELECT tag_id FROM movement_tag_link WHERE movement_id = 'm1'`)).toEqual([
    { tag_id: 'trip' },
  ]);
});

test('a movement of an unknown place is kept without tags', async () => {
  const db = await databaseAt(3, movement('gone'));
  await openOn(db);
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement')).toEqual({ total: 1 });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement_tag_link')).toEqual({ total: 0 });
});

test('upgrading renames the custom place description to tag', async () => {
  const db = await databaseAt(
    3,
    `INSERT INTO place VALUES ('trip', 'Viaje', 'Lugar personalizado', 'flight');`,
  );
  await openOn(db);
  const tag = await db.getFirstAsync<{ description: string }>(
    `SELECT description FROM movement_tag WHERE id = 'trip'`,
  );
  expect(tag?.description).toBe('Etiqueta personalizada');
});

test.each([[1], [2], [3]])('a version %s database gets the three system tags', async (version) => {
  const db = await databaseAt(version, '');
  await openOn(db);
  expect(
    await db.getAllAsync(`SELECT id, name FROM movement_tag WHERE is_system = 1 ORDER BY id`),
  ).toEqual([
    { id: 'system-card', name: 'Tarjeta de Crédito' },
    { id: 'system-installment', name: 'Cuota' },
    { id: 'system-loan', name: 'Préstamos' },
  ]);
});

test('a new install has the system tags and no user tags', async () => {
  const db = memoryDatabase();
  await openOn(db);
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement_tag')).toEqual({ total: 3 });
  expect(
    await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement_tag WHERE is_system = 0'),
  ).toEqual({ total: 0 });
});

test('profile and setup flag survive the upgrade', async () => {
  const db = await databaseAt(
    3,
    `INSERT INTO profile VALUES (1, 'Ana Pérez');
     INSERT INTO app_setting VALUES ('setup_completed', 'true');`,
  );
  await openOn(db);
  expect(await db.getFirstAsync(`SELECT full_name FROM profile WHERE id = 1`)).toEqual({
    full_name: 'Ana Pérez',
  });
  expect(await db.getFirstAsync(`SELECT value FROM app_setting WHERE key = 'setup_completed'`)).toEqual({
    value: 'true',
  });
});

test('a failing migration rolls back, keeps the version and reports the error', async () => {
  const db = await databaseAt(latest, '');
  const failing: Migration = {
    to: latest + 1,
    up: async (database) => {
      await database.execAsync('CREATE TABLE half_done (id TEXT)');
      throw new Error('boom');
    },
  };

  await expect(openOn(db, [...migrations, failing])).rejects.toThrow('boom');

  expect(await versionOf(db)).toBe(latest);
  expect(
    await db.getFirstAsync(`SELECT name FROM sqlite_master WHERE name = 'half_done'`),
  ).toBeNull();
});

const tagged = (id: string) =>
  `INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at)
   VALUES ('${id}', 'Mercado', 5000, 'expense', 'semana', 'cart', 1700000000000);`;

test('upgrading a version 4 database keeps its movements, without a loan', async () => {
  const db = await databaseAt(4, tagged('m1'));
  await openOn(db);

  expect(
    await db.getFirstAsync(
      `SELECT concept, amount, loan_id, installment_number FROM movement WHERE id = 'm1'`,
    ),
  ).toEqual({ concept: 'Mercado', amount: 5000, loan_id: null, installment_number: null });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM loan')).toEqual({ total: 0 });
});

const loan = `INSERT INTO loan (id, bank, label, pending, installment, due_day, next_installment, next_due_on, created_at, closed_at)
   VALUES ('l1', 'Banco', '', 1000, 100, 5, 1, '2026-12-05', 1, NULL);`;

const payment = (id: string, number: number) =>
  `INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at, loan_id, installment_number)
   VALUES ('${id}', 'Cuota', 100, 'expense', 'Banco', 'account_balance', 1, 'l1', ${number});`;

test('an installment of a loan cannot be recorded twice', async () => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync(loan);
  await db.execAsync(payment('p1', 1));

  await expect(db.execAsync(payment('p2', 1))).rejects.toThrow(/UNIQUE/);
  await db.execAsync(payment('p3', 2));
});

test('any number of movements can have no loan', async () => {
  const db = memoryDatabase();
  await openOn(db);

  await db.execAsync(tagged('m1') + tagged('m2'));

  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement')).toEqual({ total: 2 });
});

test('upgrading a version 5 database keeps its loans, without disbursed value or term', async () => {
  const db = await databaseAt(5, loan + payment('p1', 1));
  await openOn(db);

  expect(await db.getFirstAsync(`SELECT bank, pending, installment, principal, term FROM loan`)).toEqual({
    bank: 'Banco',
    pending: 1000,
    installment: 100,
    principal: null,
    term: null,
  });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement')).toEqual({ total: 1 });
});

test('upgrading a version 6 database adds credit cards and keeps loans and movements', async () => {
  const db = await databaseAt(6, loan + payment('p1', 1));
  await openOn(db);

  expect(await versionOf(db)).toBe(latest);
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM loan')).toEqual({ total: 1 });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM movement')).toEqual({ total: 1 });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM credit_card')).toEqual({ total: 0 });
});

const card = (changes: Record<string, string | number> = {}) => {
  const row = {
    id: 'c1',
    name: 'Nu',
    network: 'visa',
    last4: '0042',
    credit_limit: 1000,
    used: 0,
    cutoff_day: 15,
    due_day: 2,
    created_at: 1,
    ...changes,
  };
  const values = Object.values(row).map((value) => (typeof value === 'string' ? `'${value}'` : value));
  return `INSERT INTO credit_card (${Object.keys(row).join(', ')}) VALUES (${values.join(', ')})`;
};

test('credit cards keep the leading zeros of the last digits', async () => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync(card());

  expect(await db.getFirstAsync('SELECT last4 FROM credit_card')).toEqual({ last4: '0042' });
});

test.each([
  ['an unknown network', { network: 'diners' }],
  ['three digits', { last4: '123' }],
  ['a zero limit', { credit_limit: 0 }],
  ['a negative balance', { used: -1 }],
  ['a cutoff day of 32', { cutoff_day: 32 }],
  ['a due day of 0', { due_day: 0 }],
])('credit cards refuse %s', async (_, changes) => {
  const db = memoryDatabase();
  await openOn(db);

  await expect(db.execAsync(card(changes))).rejects.toThrow();
});

test('upgrading a version 7 database adds purchases and subscriptions and keeps its cards', async () => {
  const db = await databaseAt(7, card());
  await openOn(db);

  expect(await versionOf(db)).toBe(latest);
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM credit_card')).toEqual({ total: 1 });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM card_purchase')).toEqual({ total: 0 });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM card_subscription')).toEqual({ total: 0 });
});

const insert = (table: string, row: Record<string, string | number | null>) => {
  const values = Object.values(row).map((value) =>
    value === null ? 'NULL' : typeof value === 'string' ? `'${value}'` : value,
  );
  return `INSERT INTO ${table} (${Object.keys(row).join(', ')}) VALUES (${values.join(', ')})`;
};

const purchase = (changes: Record<string, string | number> = {}) =>
  insert('card_purchase', {
    id: 'p1',
    card_id: 'c1',
    name: 'MacBook',
    total: 4_560_000,
    installments: 12,
    purchased_at: 1,
    created_at: 1,
    ...changes,
  });

const subscription = (changes: Record<string, string | number | null> = {}) =>
  insert('card_subscription', {
    id: 's1',
    card_id: 'c1',
    name: 'Netflix',
    amount: 44_900,
    frequency: 'monthly',
    charge_day: 10,
    charge_month: null,
    status: 'active',
    created_at: 1,
    ...changes,
  });

test('a purchase and a subscription of an existing card are accepted', async () => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync(card());
  await db.execAsync(purchase());
  await db.execAsync(subscription());
  await db.execAsync(subscription({ id: 's2', frequency: 'yearly', charge_month: 3 }));

  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM card_subscription')).toEqual({ total: 2 });
});

test.each([
  ['a zero total', purchase({ total: 0 })],
  ['zero installments', purchase({ installments: 0 })],
  ['a card that does not exist', purchase({ card_id: 'missing' })],
  ['a zero amount', subscription({ amount: 0 })],
  ['an unknown frequency', subscription({ frequency: 'weekly' })],
  ['a charge day of 32', subscription({ charge_day: 32 })],
  ['a charge month of 13', subscription({ charge_month: 13 })],
  ['an unknown status', subscription({ status: 'paused' })],
  ['a subscription of a card that does not exist', subscription({ card_id: 'missing' })],
])('purchases and subscriptions refuse %s', async (_, statement) => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(card());

  await expect(db.execAsync(statement)).rejects.toThrow();
});

const service = `INSERT INTO monthly_service (id, name, icon) VALUES ('internet', 'Internet', 'wifi');`;

const expense = (id: string, serviceId: string | null) =>
  insert('movement', {
    id,
    concept: 'Pago',
    amount: 100,
    kind: 'expense',
    detail: 'Internet',
    icon: 'wifi',
    occurred_at: 1,
    service_id: serviceId,
  });

test('upgrading a version 8 database keeps movements, tags and loan payments, without a service', async () => {
  const db = await databaseAt(
    8,
    `${loan}
     ${payment('p1', 1)}
     INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at)
     VALUES ('m1', 'Mercado', 5000, 'expense', 'Semana', 'cart', 2);
     INSERT INTO movement_tag (id, name, description, icon) VALUES ('casa', 'Casa', '', 'home');
     INSERT INTO movement_tag_link (movement_id, tag_id, position) VALUES ('m1', 'casa', 0);`,
  );
  await openOn(db);

  expect(await versionOf(db)).toBe(latest);
  expect(
    await db.getAllAsync(
      'SELECT id, concept, amount, loan_id, installment_number, service_id FROM movement ORDER BY id',
    ),
  ).toEqual([
    { id: 'm1', concept: 'Mercado', amount: 5000, loan_id: null, installment_number: null, service_id: null },
    { id: 'p1', concept: 'Cuota', amount: 100, loan_id: 'l1', installment_number: 1, service_id: null },
  ]);
  expect(await db.getAllAsync('SELECT movement_id, tag_id, position FROM movement_tag_link')).toEqual([
    { movement_id: 'm1', tag_id: 'casa', position: 0 },
  ]);
});

test('deleting a service keeps its movements and removes their link', async () => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(service);
  await db.execAsync(expense('m1', 'internet'));
  await db.execAsync(expense('m2', 'internet'));

  await db.execAsync(`DELETE FROM monthly_service WHERE id = 'internet'`);

  expect(
    await db.getAllAsync('SELECT id, amount, detail, occurred_at, service_id FROM movement ORDER BY id'),
  ).toEqual([
    { id: 'm1', amount: 100, detail: 'Internet', occurred_at: 1, service_id: null },
    { id: 'm2', amount: 100, detail: 'Internet', occurred_at: 1, service_id: null },
  ]);
});

test('a movement refuses a service that does not exist', async () => {
  const db = memoryDatabase();
  await openOn(db);
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await expect(db.execAsync(expense('m1', 'missing'))).rejects.toThrow(/FOREIGN KEY/);
});

test('upgrading a version 9 database keeps its data and adds an empty list of notifications', async () => {
  const db = await databaseAt(9, `${card()}; ${purchase()}; ${subscription()}; ${service} ${expense('m1', 'internet')};`);
  await openOn(db);

  expect(await versionOf(db)).toBe(latest);
  for (const table of ['credit_card', 'card_purchase', 'card_subscription', 'monthly_service']) {
    expect(await db.getFirstAsync(`SELECT COUNT(*) AS total FROM ${table}`)).toEqual({ total: 1 });
  }
  expect(await db.getFirstAsync('SELECT id, service_id FROM movement')).toEqual({ id: 'm1', service_id: 'internet' });
  expect(await db.getFirstAsync('SELECT COUNT(*) AS total FROM notification')).toEqual({ total: 0 });
});

test('a notification is born unread, and is read or not', async () => {
  const db = memoryDatabase();
  await openOn(db);
  const row = { id: 'n1', kind: 'card-cutoff', event_on: '2026-12-15', occurred_at: 1, content: '{}' };
  await db.execAsync(insert('notification', row));

  expect(await db.getFirstAsync('SELECT is_read FROM notification')).toEqual({ is_read: 0 });
  await expect(db.execAsync(insert('notification', { ...row, id: 'n2', is_read: 2 }))).rejects.toThrow();
});
