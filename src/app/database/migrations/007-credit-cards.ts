import type { Migration } from '@ng-native/expo/database';

/**
 * Version 7: credit cards. `last4` is text so `0042` keeps its zeros, and the column is
 * `credit_limit` because `limit` is reserved in SQL.
 */
export const creditCards: Migration = {
  to: 7,
  up: (db) =>
    db.execAsync(`
        CREATE TABLE credit_card (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          network TEXT NOT NULL CHECK (network IN ('visa', 'mastercard', 'amex')),
          last4 TEXT NOT NULL CHECK (length(last4) = 4),
          credit_limit INTEGER NOT NULL CHECK (credit_limit > 0),
          used INTEGER NOT NULL CHECK (used >= 0),
          cutoff_day INTEGER NOT NULL CHECK (cutoff_day BETWEEN 1 AND 31),
          due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
          created_at INTEGER NOT NULL
        );
      `),
};
