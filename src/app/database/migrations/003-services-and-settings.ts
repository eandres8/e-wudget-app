import type { Migration } from '@ng-native/expo/database';

/**
 * Version 3: drops the place seed, since places now come from the first-run setup, and adds the
 * monthly services and the settings table where that setup leaves its flag.
 */
export const servicesAndSettings: Migration = {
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
};
