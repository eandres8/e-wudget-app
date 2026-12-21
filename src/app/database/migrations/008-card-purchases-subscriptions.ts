import type { Migration } from '@ng-native/expo/database';

/**
 * Version 8: purchases in installments and subscriptions of a credit card. Both belong to a card
 * and are deleted by the app with it, in one transaction; there is no `ON DELETE CASCADE`.
 * `charge_month` is null in a monthly subscription.
 */
export const cardPurchasesAndSubscriptions: Migration = {
  to: 8,
  up: (db) =>
    db.execAsync(`
        CREATE TABLE card_purchase (
          id TEXT PRIMARY KEY NOT NULL,
          card_id TEXT NOT NULL REFERENCES credit_card (id),
          name TEXT NOT NULL,
          total INTEGER NOT NULL CHECK (total > 0),
          installments INTEGER NOT NULL CHECK (installments >= 1),
          purchased_at INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX idx_card_purchase_card ON card_purchase (card_id);

        CREATE TABLE card_subscription (
          id TEXT PRIMARY KEY NOT NULL,
          card_id TEXT NOT NULL REFERENCES credit_card (id),
          name TEXT NOT NULL,
          amount INTEGER NOT NULL CHECK (amount > 0),
          frequency TEXT NOT NULL CHECK (frequency IN ('monthly', 'yearly')),
          charge_day INTEGER NOT NULL CHECK (charge_day BETWEEN 1 AND 31),
          charge_month INTEGER CHECK (charge_month BETWEEN 1 AND 12),
          status TEXT NOT NULL CHECK (status IN ('active', 'suspended', 'cancelled')),
          created_at INTEGER NOT NULL
        );
        CREATE INDEX idx_card_subscription_card ON card_subscription (card_id);
      `),
};
