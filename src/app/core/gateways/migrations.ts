import type { Migration } from '@ng-native/expo/database';

/** The schema, one step per version. Version 2 seeds the places a movement can belong to. */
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
];
