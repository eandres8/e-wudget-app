import { Injectable, inject } from '@angular/core';

import { LOAN_GROUP } from '@src/app/core/constants/loan-payment.ts';
import type { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementKind } from '@src/app/core/entities/movement.ts';
import type { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import type { Group } from '@src/app/core/entities/group.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import type { Period } from '@src/app/core/entities/period.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the form collects. The amount is raw text: "178,400", "1.200.000". */
export interface RegisterMovementCommand {
  kind: MovementKind;
  concept: string;
  amount: string;
  category: MovementCategory | undefined;
  group: Group | undefined;
  detail?: string;
}

/** The ledger: movements, their totals and groups. Answers with a `Result`, never throws. */
@Injectable()
export class LedgerService {
  private readonly movements = inject(MovementRepository);
  private readonly groupsRepository = inject(GroupRepository);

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

  groups(): Promise<Result<readonly Group[]>> {
    return this.groupsRepository.all();
  }

  /** The group names the ledger can be filtered by: the user's, and the loan payments' own. */
  async filterableGroups(): Promise<Result<readonly string[]>> {
    const groups = await this.groupsRepository.all();
    if (!groups.isOk) return groups;
    const names = groups.data.map((group) => group.name);
    return Result.ok(names.includes(LOAN_GROUP.name) ? names : [...names, LOAN_GROUP.name]);
  }

  /** Records a new income or expense. A failure carries a message fit to show. */
  async registerMovement(command: RegisterMovementCommand): Promise<Result<Movement>> {
    const digits = command.amount.replace(/\D/g, '');
    if (!digits) return Result.fail(new Error('Ingresa el monto'));
    if (!command.category) return Result.fail(new Error('Elige una categoría'));
    if (!command.group) return Result.fail(new Error('Elige a qué grupo pertenece'));

    const { kind, concept, category, group, detail } = command;
    const registered = await attempt(async () =>
      Movement.register(
        { kind, concept, amount: Money.of(digits), category, group, detail },
        this.movements.nextId(),
        now(),
      ),
    );
    if (!registered.isOk) return registered;

    const saved = await this.movements.add(registered.data);
    return saved.isOk ? registered : saved;
  }
}
