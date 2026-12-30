import { Injectable, inject, signal } from '@angular/core';

import { MAX_MOVEMENT_TAGS } from '@src/app/core/constants/system-tags.ts';
import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementKind } from '@src/app/core/entities/movement.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import type { Period } from '@src/app/core/entities/period.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the form collects. The amount is raw text: "178,400", "1.200.000". */
export interface RegisterMovementCommand {
  kind: MovementKind;
  concept: string;
  amount: string;
  category: MovementCategory | undefined;
  /** 0 to 3 tags, in the order they were marked. */
  tags: readonly Tag[];
  /** The monthly service an expense pays. */
  service?: MonthlyService;
  detail?: string;
}

/** The ledger: movements, their totals and tags. Answers with a `Result`, never throws. */
@Injectable()
export class LedgerService {
  private readonly movements = inject(MovementRepository);
  private readonly tagsRepository = inject(TagRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever depends on the movements reads again. */
  readonly revision = this.writes.asReadonly();

  /** The movements of a period that pass the filter, newest first. */
  movementsIn(period: Period, filter: MovementFilter): Promise<Result<readonly Movement[]>> {
    return this.movements.inPeriod(period, filter);
  }

  /** What came in and went out in a period, counting only what passes the filter. */
  summaryOf(period: Period, filter: MovementFilter): Promise<Result<BalanceSummary>> {
    return this.movements.summary(period, filter);
  }

  /** The period of the oldest movement, or undefined while there are none. */
  firstPeriod(): Promise<Result<Period | undefined>> {
    return this.movements.firstPeriod();
  }

  /** Every tag, the system's included. */
  tags(): Promise<Result<readonly Tag[]>> {
    return this.tagsRepository.all();
  }

  /** The tags the ledger can be filtered by: all of them, the system's among them. */
  filterableTags(): Promise<Result<readonly Tag[]>> {
    return this.tagsRepository.all();
  }

  /** Records a new income or expense. A failure carries a message fit to show. */
  async registerMovement(command: RegisterMovementCommand): Promise<Result<Movement>> {
    const digits = command.amount.replace(/\D/g, '');
    if (!digits) return Result.fail(new Error('Ingresa el monto'));
    if (!command.category) return Result.fail(new Error('Elige una categoría'));
    if (command.tags.length > MAX_MOVEMENT_TAGS) {
      return Result.fail(new Error(`Máximo ${MAX_MOVEMENT_TAGS} etiquetas por movimiento`));
    }

    const { kind, concept, category, tags, service, detail } = command;
    const registered = await attempt(async () =>
      Movement.register(
        { kind, concept, amount: Money.of(digits), category, tags, service, detail },
        this.movements.nextId(),
        now(),
      ),
    );
    if (!registered.isOk) return registered;

    const saved = await this.movements.add(registered.data);
    if (!saved.isOk) return saved;
    this.writes.update((count) => count + 1);
    return registered;
  }
}
