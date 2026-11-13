import type { Provider } from '@angular/core';
import { LedgerService } from './ledger/application/ledger.service.ts';
import { RegisterMovement } from './ledger/application/register-movement.ts';
import { MovementRepository } from './ledger/domain/movement.repository.ts';
import { PlaceRepository } from './ledger/domain/place.repository.ts';
import { MockMovementRepository } from './ledger/infrastructure/mock-movement.repository.ts';
import { MockPlaceRepository } from './ledger/infrastructure/mock-place.repository.ts';
import { ProfileService } from './profile/application/profile.service.ts';
import { ProfileRepository } from './profile/domain/profile.repository.ts';
import { MockProfileRepository } from './profile/infrastructure/mock-profile.repository.ts';

/**
 * Binds each domain port to its implementation. The screens still read mocks: when real data
 * exists, point each port at its `Sqlite*` repository (`SqliteMovementRepository`,
 * `SqlitePlaceRepository`, `SqliteProfileRepository`).
 */
export function provideCore(): Provider[] {
  return [
    { provide: MovementRepository, useClass: MockMovementRepository },
    { provide: PlaceRepository, useClass: MockPlaceRepository },
    { provide: ProfileRepository, useClass: MockProfileRepository },
    RegisterMovement,
    LedgerService,
    ProfileService,
  ];
}
