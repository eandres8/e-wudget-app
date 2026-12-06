import type { Migration } from '@ng-native/expo/database';

/** Version 2: seeded three default places (dropped again in version 3). */
export const seedPlaces: Migration = {
  to: 2,
  up: (db) =>
    db.execAsync(`
        INSERT INTO place (id, name, description, icon) VALUES
          ('home', 'Mi Casa', 'Residencia', 'home'),
          ('family', 'Familia', 'Casa Padres', 'family_restroom'),
          ('rental', 'Arriendo', 'Apto 302', 'apartment');
      `),
};
