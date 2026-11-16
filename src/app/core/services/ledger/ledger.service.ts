import { Injectable, inject } from '@angular/core';

import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementKind } from '@src/app/core/entities/movement.ts';
import type { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import type { Place } from '@src/app/core/entities/place.ts';
import { MovementRepository } from '@src/app/core/repositories/movement.repository.ts';
import { PlaceRepository } from '@src/app/core/repositories/place.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the form collects. The amount is raw text: "178,400", "1.200.000". */
export interface RegisterMovementCommand {
  kind: MovementKind;
  concept: string;
  amount: string;
  category: MovementCategory | undefined;
  place: Place | undefined;
  detail?: string;
}

/** The ledger: movements, balance and places. Answers with a `Result`, never throws. */
@Injectable()
export class LedgerService {
  private readonly movements = inject(MovementRepository);
  private readonly placesRepository = inject(PlaceRepository);

  recentMovements(limit: number): Promise<Result<readonly Movement[]>> {
    return this.movements.recent(limit);
  }

  balance(): Promise<Result<BalanceSummary>> {
    return this.movements.balance();
  }

  places(): Promise<Result<readonly Place[]>> {
    return this.placesRepository.all();
  }

  /** Records a new income or expense. A failure carries a message fit to show. */
  async registerMovement(command: RegisterMovementCommand): Promise<Result<Movement>> {
    const digits = command.amount.replace(/\D/g, '');
    if (!digits) return Result.fail(new Error('Ingresa el monto'));
    if (!command.category) return Result.fail(new Error('Elige una categoría'));
    if (!command.place) return Result.fail(new Error('Elige a qué lugar pertenece'));

    const { kind, concept, category, place, detail } = command;
    const registered = await attempt(async () =>
      Movement.register(
        { kind, concept, amount: Money.of(digits), category, place, detail },
        this.movements.nextId(),
        now(),
      ),
    );
    if (!registered.isOk) return registered;

    const saved = await this.movements.add(registered.data);
    return saved.isOk ? registered : saved;
  }
}
