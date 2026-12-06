import { database } from '@ng-native/expo/database';

import { migrations } from '@src/app/database/migrations/index.ts';

/** The app's SQLite database. Opened and migrated on the first `ready()`, not at startup. */
export const appDatabase = database('ewudget.db', migrations, {
  onOpen: (db) => db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;'),
});
