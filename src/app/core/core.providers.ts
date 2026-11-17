import type { Provider } from '@angular/core';

import { MockMovementRepository } from '@src/app/core/repositories/mock-movement.repository.ts';
import { MockPlaceRepository } from '@src/app/core/repositories/mock-place.repository.ts';
import { MockProfileRepository } from '@src/app/core/repositories/mock-profile.repository.ts';
import { MockSetupRepository } from '@src/app/core/repositories/mock-setup.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement.repository.ts';
import { PlaceRepository } from '@src/app/core/repositories/place.repository.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/sqlite-movement.repository.ts';
import { SqlitePlaceRepository } from '@src/app/core/repositories/sqlite-place.repository.ts';
import { SqliteProfileRepository } from '@src/app/core/repositories/sqlite-profile.repository.ts';
import { SqliteSetupRepository } from '@src/app/core/repositories/sqlite-setup.repository.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { NoopSplashService } from '@src/app/core/services/noop-splash.service.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { SplashService } from '@src/app/core/services/splash.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

const services: Provider[] = [StorageService, LedgerService, ProfileService, SetupService];

/**
 * Binds each repository port to its SQLite implementation. `SplashService` is bound in `main.ts`,
 * since its Expo implementation loads a native module that tests cannot.
 */
export function provideCore(): Provider[] {
  return [
    { provide: MovementRepository, useClass: SqliteMovementRepository },
    { provide: PlaceRepository, useClass: SqlitePlaceRepository },
    { provide: ProfileRepository, useClass: SqliteProfileRepository },
    { provide: SetupRepository, useClass: SqliteSetupRepository },
    ...services,
  ];
}

/** The same bindings over in-memory mock data, for tests and previews. */
export function provideCoreMocks(): Provider[] {
  return [
    { provide: MovementRepository, useClass: MockMovementRepository },
    { provide: PlaceRepository, useClass: MockPlaceRepository },
    { provide: ProfileRepository, useClass: MockProfileRepository },
    { provide: SetupRepository, useClass: MockSetupRepository },
    { provide: SplashService, useClass: NoopSplashService },
    ...services,
  ];
}
