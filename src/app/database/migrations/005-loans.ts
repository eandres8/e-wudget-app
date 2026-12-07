import type { Migration } from '@ng-native/expo/database';

/**
 * Version 5: loans, and the link from a movement to the loan installment it paid. The unique index
 * keeps an installment from being recorded twice. Deleting a loan removes its payments explicitly,
 * so the foreign key does not cascade.
 */
export const loans: Migration = {
  to: 5,
  up: (db) =>
    db.execAsync(`
        CREATE TABLE loan (
          id TEXT PRIMARY KEY NOT NULL,
          bank TEXT NOT NULL,
          label TEXT NOT NULL,
          pending INTEGER NOT NULL CHECK (pending >= 0),
          installment INTEGER NOT NULL CHECK (installment > 0),
          due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
          next_installment INTEGER NOT NULL CHECK (next_installment >= 1),
          next_due_on TEXT NOT NULL, -- YYYY-MM-DD
          created_at INTEGER NOT NULL,
          closed_at INTEGER
        );
        ALTER TABLE movement ADD COLUMN loan_id TEXT REFERENCES loan (id);
        ALTER TABLE movement ADD COLUMN installment_number INTEGER;
        CREATE UNIQUE INDEX movement_loan_installment
          ON movement (loan_id, installment_number) WHERE loan_id IS NOT NULL;
      `),
};
