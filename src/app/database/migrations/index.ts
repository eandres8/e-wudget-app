import type { Migration } from '@ng-native/expo/database';

import { initialSchema } from '@src/app/database/migrations/001-initial-schema.ts';
import { seedPlaces } from '@src/app/database/migrations/002-seed-places.ts';
import { servicesAndSettings } from '@src/app/database/migrations/003-services-and-settings.ts';
import { placesToTags } from '@src/app/database/migrations/004-places-to-tags.ts';
import { loans } from '@src/app/database/migrations/005-loans.ts';
import { loanOrigin } from '@src/app/database/migrations/006-loan-origin.ts';
import { creditCards } from '@src/app/database/migrations/007-credit-cards.ts';
import { cardPurchasesAndSubscriptions } from '@src/app/database/migrations/008-card-purchases-subscriptions.ts';
import { movementService } from '@src/app/database/migrations/009-movement-service.ts';
import { notifications } from '@src/app/database/migrations/010-notifications.ts';

/**
 * The schema, one step per version, in order. A step already applied on a device is never edited:
 * the database remembers its version, so a changed step only runs on installs that never saw it.
 * A schema change is always a new file with the next version, added here.
 */
export const migrations: readonly Migration[] = [
  initialSchema,
  seedPlaces,
  servicesAndSettings,
  placesToTags,
  loans,
  loanOrigin,
  creditCards,
  cardPurchasesAndSubscriptions,
  movementService,
  notifications,
];
