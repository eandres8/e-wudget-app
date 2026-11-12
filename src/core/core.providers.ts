import type { Provider } from '@angular/core';
import { MovementRepository } from './ledger/domain/movement.repository.ts';
import { MockMovementRepository } from './ledger/infrastructure/mock-movement.repository.ts';
import { ProfileRepository } from './profile/domain/profile.repository.ts';
import { MockProfileRepository } from './profile/infrastructure/mock-profile.repository.ts';

/** Binds each domain port to its implementation. Swap the mocks here when the real data exists. */
export function provideCore(): Provider[] {
  return [
    { provide: MovementRepository, useClass: MockMovementRepository },
    { provide: ProfileRepository, useClass: MockProfileRepository },
  ];
}
