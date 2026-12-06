import type { Migration } from '@ng-native/expo/database';

/**
 * Version 4: renames places to groups. The table becomes movement_group (group is reserved in SQL)
 * and the movement column becomes group_name.
 */
export const placesToGroups: Migration = {
  to: 4,
  up: (db) =>
    db.execAsync(`
        ALTER TABLE place RENAME TO movement_group;
        ALTER TABLE movement RENAME COLUMN place TO group_name;
        UPDATE movement_group SET description = 'Grupo personalizado'
          WHERE description = 'Lugar personalizado';
      `),
};
