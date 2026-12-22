import type { Migration } from '@ng-native/expo/database';

/**
 * Version 4: places become tags. A movement carries 0..3 tags through movement_tag_link instead of
 * one place column, and three system tags are seeded with fixed ids.
 *
 * Old movements stored the place id (versions 1-3), so each one is linked to the tag whose id
 * matches, or else whose name does.
 */
export const placesToTags: Migration = {
  to: 4,
  up: (db) =>
    db.execAsync(`
        ALTER TABLE place RENAME TO movement_tag;
        ALTER TABLE movement_tag ADD COLUMN is_system INTEGER NOT NULL DEFAULT 0;
        UPDATE movement_tag SET description = 'Etiqueta personalizada'
          WHERE description = 'Lugar personalizado';
        CREATE TABLE movement_tag_link (
          movement_id TEXT NOT NULL REFERENCES movement (id) ON DELETE CASCADE,
          tag_id TEXT NOT NULL REFERENCES movement_tag (id) ON DELETE CASCADE,
          position INTEGER NOT NULL,
          PRIMARY KEY (movement_id, tag_id)
        );
        INSERT INTO movement_tag_link (movement_id, tag_id, position)
          SELECT movement_id, tag_id, 0 FROM (
            SELECT m.id AS movement_id,
                   (SELECT t.id FROM movement_tag t
                     WHERE t.id = m.place OR t.name = m.place
                     ORDER BY t.id = m.place DESC LIMIT 1) AS tag_id
              FROM movement m
          ) WHERE tag_id IS NOT NULL;
        ALTER TABLE movement DROP COLUMN place;
        INSERT INTO movement_tag (id, name, description, icon, is_system) VALUES
          ('system-loan', 'Préstamos', 'Pagos de préstamos', 'account_balance', 1),
          ('system-card', 'Tarjeta de Crédito', 'Movimientos de tarjetas de crédito', 'credit_card', 1),
          ('system-installment', 'Cuota', 'Cuotas de préstamos y compras', 'event_repeat', 1);
      `),
};
