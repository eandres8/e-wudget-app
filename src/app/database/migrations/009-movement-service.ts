import type { Migration } from '@ng-native/expo/database';

/**
 * Version 9: the monthly service an expense pays, if any. Deleting a service keeps its movements
 * and only removes the link.
 */
export const movementService: Migration = {
  to: 9,
  up: (db) =>
    db.execAsync(`
        ALTER TABLE movement ADD COLUMN service_id TEXT REFERENCES monthly_service (id) ON DELETE SET NULL;
        CREATE INDEX movement_service ON movement (service_id, occurred_at) WHERE service_id IS NOT NULL;
      `),
};
