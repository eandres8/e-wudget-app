import type { Migration } from '@ng-native/expo/database';

/**
 * Version 10: the notifications already told to the user, and whether they were read. `content` is
 * JSON because each kind has its own data and it is never filtered by. There is no foreign key: a
 * past notification outlives the card or service it came from.
 */
export const notifications: Migration = {
  to: 10,
  up: (db) =>
    db.execAsync(`
        CREATE TABLE notification (
          id TEXT PRIMARY KEY NOT NULL,
          kind TEXT NOT NULL,
          event_on TEXT NOT NULL,
          occurred_at INTEGER NOT NULL,
          is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
          content TEXT NOT NULL
        );
      `),
};
