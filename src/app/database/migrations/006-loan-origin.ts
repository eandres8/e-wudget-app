import type { Migration } from '@ng-native/expo/database';

/**
 * Version 6: what a loan started as, its disbursed value and its term in installments. Both are
 * nullable: the loans already stored do not have them until they are edited.
 */
export const loanOrigin: Migration = {
  to: 6,
  up: (db) =>
    db.execAsync(`
        ALTER TABLE loan ADD COLUMN principal INTEGER CHECK (principal > 0);
        ALTER TABLE loan ADD COLUMN term INTEGER CHECK (term > 0);
      `),
};
