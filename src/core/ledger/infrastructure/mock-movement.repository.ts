import { Injectable } from '@angular/core';

import { BalanceSummary } from '../domain/balance-summary.ts';
import { Money } from '../domain/money.ts';
import { Movement, type MovementProps } from '../domain/movement.ts';
import { daysAgo } from '../../shared/time/calendar.ts';
import { MovementRepository } from '../domain/movement.repository.ts';

/** Mock data until the real source exists. Dates are relative to now, so "Hoy" stays today. */
@Injectable()
export class MockMovementRepository extends MovementRepository {
  /** Movements registered during this session, newest first. */
  private added: readonly Movement[] = [];

  async recent(limit: number): Promise<readonly Movement[]> {
    return [...this.added, ...this.seed()].slice(0, limit);
  }

  async balance(): Promise<BalanceSummary> {
    const sum = (isIncome: boolean) =>
      this.added
        .filter((movement) => movement.isIncome === isIncome)
        .reduce((total, movement) => total.plus(movement.signedAmount), Money.zero);
    const income = sum(true);
    const expense = sum(false).negate();

    return new BalanceSummary(
      Money.of(4_850_200).plus(income).minus(expense),
      Money.of(6_200_000).plus(income),
      Money.of(1_349_800).plus(expense),
    );
  }

  nextId(): string {
    return `mv-new-${this.added.length + 1}`;
  }

  async add(movement: Movement): Promise<void> {
    this.added = [movement, ...this.added];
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
        place: 'Casa Familia',
        detail: 'Servicios fijos',
        icon: 'arrow_outward',
        occurredAt: at(0, 11, 30),
      }),
      movement({
        id: 'mv-2',
        concept: 'Abono Nómina Quincenal',
        pesos: 3_100_000,
        kind: 'income',
        place: 'Cuenta Principal',
        detail: 'Ingreso laboral',
        icon: 'arrow_downward',
        occurredAt: at(1, 8, 15),
      }),
      movement({
        id: 'mv-3',
        concept: 'Factura de Energía (Luz)',
        pesos: 142_500,
        kind: 'expense',
        place: 'Mi Casa',
        detail: 'Enel Codensa',
        icon: 'bolt',
        occurredAt: at(3, 10, 0),
      }),
      movement({
        id: 'mv-4',
        concept: 'Internet y Telefonía',
        pesos: 89_900,
        kind: 'expense',
        place: 'Apto Arrendado',
        detail: 'Claro Hogar',
        icon: 'wifi',
        occurredAt: at(7, 9, 20),
      }),
      movement({
        id: 'mv-5',
        concept: 'Cobro Canon Arriendo',
        pesos: 1_450_000,
        kind: 'income',
        place: 'Apto Arrendado',
        detail: 'Ingreso arriendo',
        icon: 'key',
        occurredAt: at(10, 14, 45),
      }),
    ];
  }
}
