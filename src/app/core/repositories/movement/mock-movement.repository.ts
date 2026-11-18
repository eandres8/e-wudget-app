import { Injectable } from '@angular/core';

import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import { daysAgo } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';

/** Mock data until the real source exists. Dates are relative to now, so "Hoy" stays today. */
@Injectable()
export class MockMovementRepository extends MovementRepository {
  /** Movements registered during this session, newest first. */
  private added: readonly Movement[] = [];

  async recent(limit: number): Promise<Result<readonly Movement[]>> {
    return Result.ok([...this.added, ...this.seed()].slice(0, limit));
  }

  async balance(): Promise<Result<BalanceSummary>> {
    const sum = (isIncome: boolean) =>
      this.added
        .filter((movement) => movement.isIncome === isIncome)
        .reduce((total, movement) => total.plus(movement.signedAmount), Money.zero);
    const income = sum(true);
    const expense = sum(false).negate();

    return Result.ok(
      new BalanceSummary(
        Money.of(4_850_200).plus(income).minus(expense),
        Money.of(6_200_000).plus(income),
        Money.of(1_349_800).plus(expense),
      ),
    );
  }

  nextId(): string {
    return `mv-new-${this.added.length + 1}`;
  }

  async add(movement: Movement): Promise<Result<void>> {
    this.added = [movement, ...this.added];
    return Result.ok(undefined);
  }

  private seed(): Movement[] {
    const at = (days: number, hours: number, minutes: number) => daysAgo(days, { hours, minutes });
    const movement = (props: Omit<MovementProps, 'amount'> & { pesos: number }) =>
      new Movement({ ...props, amount: Money.of(props.pesos) });

    return [
      movement({
        id: 'mv-1',
        concept: 'Pago Arriendo',
        pesos: 850_000,
        kind: 'expense',
        group: 'Casa Familia',
        detail: 'Servicios fijos',
        icon: 'arrow_outward',
        occurredAt: at(0, 11, 30),
      }),
      movement({
        id: 'mv-2',
        concept: 'Abono Nómina Quincenal',
        pesos: 3_100_000,
        kind: 'income',
        group: 'Cuenta Principal',
        detail: 'Ingreso laboral',
        icon: 'arrow_downward',
        occurredAt: at(1, 8, 15),
      }),
      movement({
        id: 'mv-3',
        concept: 'Factura de Energía (Luz)',
        pesos: 142_500,
        kind: 'expense',
        group: 'Mi Casa',
        detail: 'Enel Codensa',
        icon: 'bolt',
        occurredAt: at(3, 10, 0),
      }),
      movement({
        id: 'mv-4',
        concept: 'Internet y Telefonía',
        pesos: 89_900,
        kind: 'expense',
        group: 'Apto Arrendado',
        detail: 'Claro Hogar',
        icon: 'wifi',
        occurredAt: at(7, 9, 20),
      }),
      movement({
        id: 'mv-5',
        concept: 'Cobro Canon Arriendo',
        pesos: 1_450_000,
        kind: 'income',
        group: 'Apto Arrendado',
        detail: 'Ingreso arriendo',
        icon: 'key',
        occurredAt: at(10, 14, 45),
      }),
    ];
  }
}
