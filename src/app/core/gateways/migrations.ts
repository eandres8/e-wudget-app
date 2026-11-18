import type { Migration } from '@ng-native/expo/database';

/**
 * The schema, one step per version. A step already applied on a device is never edited: the
 * database remembers its version, so a changed step only runs on installs that never saw it.
 * Version 2 seeded the places; version 3 drops that seed, since places now come from the first-run
 * setup, and adds the monthly services and the settings table where that setup leaves its flag.
 * Version 4 renames places to groups: the table becomes movement_group (group is reserved in SQL)
 * and the movement column becomes group_name.
 */
export const migrations: readonly Migration[] = [
  {
    to: 1,
    up: (db) =>
      db.execAsync(`
        CREATE TABLE place (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          icon TEXT NOT NULL
        );
        CREATE TABLE movement (
          id TEXT PRIMARY KEY NOT NULL,
          concept TEXT NOT NULL,
          amount INTEGER NOT NULL CHECK (amount > 0),
          kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
          place TEXT NOT NULL,
          detail TEXT NOT NULL,
          icon TEXT NOT NULL,
          occurred_at INTEGER NOT NULL
        );
        CREATE INDEX movement_occurred_at ON movement (occurred_at DESC);
        CREATE TABLE profile (
          id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
          full_name TEXT NOT NULL
        );
      `),
  },
  {
    to: 2,
    up: (db) =>
      db.execAsync(`
        INSERT INTO place (id, name, description, icon) VALUES
          ('home', 'Mi Casa', 'Residencia', 'home'),
          ('family', 'Familia', 'Casa Padres', 'family_restroom'),
          ('rental', 'Arriendo', 'Apto 302', 'apartment');
      `),
  },
  {
    to: 3,
    up: (db) =>
      db.execAsync(`
        DELETE FROM place WHERE id IN ('home', 'family', 'rental');
        CREATE TABLE monthly_service (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          icon TEXT NOT NULL
        );
        CREATE TABLE app_setting (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `),
  },
  {
    to: 4,
    up: (db) =>
      db.execAsync(`
        ALTER TABLE place RENAME TO movement_group;
        ALTER TABLE movement RENAME COLUMN place TO group_name;
        UPDATE movement_group SET description = 'Grupo personalizado'
          WHERE description = 'Lugar personalizado';
      `),
  },
];
