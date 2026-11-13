import { Injectable, inject } from '@angular/core';

import { attempt } from '../../utils/attempt.ts';
import type { Result } from '../../utils/types/result.type.ts';
import type { BalanceSummary } from '../domain/balance-summary.ts';
import type { Movement } from '../domain/movement.ts';
import { MovementRepository } from '../domain/movement.repository.ts';
import type { Place } from '../domain/place.ts';
import { PlaceRepository } from '../domain/place.repository.ts';

/** Reads the ledger: movements, balance and places. Answers with a `Result`, never throws. */
@Injectable()
export class LedgerService {
  private readonly movements = inject(MovementRepository);
  private readonly placesRepository = inject(PlaceRepository);

  recentMovements(limit: number): Promise<Result<readonly Movement[]>> {
    return attempt(() => this.movements.recent(limit));
  }

  balance(): Promise<Result<BalanceSummary>> {
    return attempt(() => this.movements.balance());
  }

  places(): Promise<Result<readonly Place[]>> {
    return attempt(() => this.placesRepository.all());
  }
}
