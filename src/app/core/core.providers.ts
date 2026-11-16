import type { Provider } from '@angular/core';

import { MockMovementRepository } from '@src/app/core/repositories/mock-movement.repository.ts';
import { MockPlaceRepository } from '@src/app/core/repositories/mock-place.repository.ts';
import { MockProfileRepository } from '@src/app/core/repositories/mock-profile.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement.repository.ts';
import { PlaceRepository } from '@src/app/core/repositories/place.repository.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/sqlite-movement.repository.ts';
import { SqlitePlaceRepository } from '@src/app/core/repositories/sqlite-place.repository.ts';
import { SqliteProfileRepository } from '@src/app/core/repositories/sqlite-profile.repository.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

const services: Provider[] = [StorageService, LedgerService, ProfileService];

/** Binds each repository port to its SQLite implementation. */
export function provideCore(): Provider[] {
  return [
    { provide: MovementRepository, useClass: SqliteMovementRepository },
    { provide: PlaceRepository, useClass: SqlitePlaceRepository },
    { provide: ProfileRepository, useClass: SqliteProfileRepository },
    ...services,
  ];
}

/** The same bindings over in-memory mock data, for tests and previews. */
export function provideCoreMocks(): Provider[] {
  return [
    { provide: MovementRepository, useClass: MockMovementRepository },
    { provide: PlaceRepository, useClass: MockPlaceRepository },
    { provide: ProfileRepository, useClass: MockProfileRepository },
    ...services,
  ];
}
