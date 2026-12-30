import { Injectable } from '@angular/core';

import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import type { ServicePayment } from '@src/app/core/entities/service-payment-estimate.ts';
import { mockFamily, mockHome, mockRental } from '@src/app/core/repositories/tag/mock-tag.repository.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { moment, now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';

/**
 * Mock data until the real source exists. The seed is anchored by month (the current one and the
 * one before it, on days up to 28), so it stays valid whichever day the tests run.
 */
@Injectable()
export class MockMovementRepository extends MovementRepository {
  /** Movements registered during this session. */
  private added: readonly Movement[] = [];
  private issued = 0;

  async inPeriod(period: Period, filter: MovementFilter): Promise<Result<readonly Movement[]>> {
    return Result.ok(this.matching(period, filter));
  }

  async summary(period: Period, filter: MovementFilter): Promise<Result<BalanceSummary>> {
    const matching = this.matching(period, filter);
    const sum = (isIncome: boolean) =>
      matching
        .filter((movement) => movement.isIncome === isIncome)
        .reduce((total, movement) => total.plus(movement.amount), Money.zero);

    return Result.ok(new BalanceSummary(sum(true), sum(false)));
  }

  async firstPeriod(): Promise<Result<Period | undefined>> {
    const [oldest] = this.all()
      .map((movement) => movement.occurredAt)
      .sort((a, b) => a.getTime() - b.getTime());
    return Result.ok(oldest ? Period.of(oldest) : undefined);
  }

  async servicePayments(): Promise<Result<ReadonlyMap<string, readonly ServicePayment[]>>> {
    const byService = new Map<string, ServicePayment[]>();
    const newestFirst = this.all().sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
    for (const { serviceId, occurredAt, amount } of newestFirst) {
      if (!serviceId) continue;
      byService.set(serviceId, [...(byService.get(serviceId) ?? []), { paidAt: occurredAt, amount }]);
    }
    return Result.ok(byService);
  }

  nextId(): string {
    return `mv-new-${++this.issued}`;
  }

  async add(movement: Movement): Promise<Result<void>> {
    this.added = [movement, ...this.added];
    return Result.ok(undefined);
  }

  /** Forgets a movement added during this session: what deleting a mock loan does to its payments. */
  discard(id: string): void {
    this.added = this.added.filter((movement) => movement.id !== id);
  }

  /** The movements of the period that pass the filter, newest first. */
  private matching(period: Period, filter: MovementFilter): Movement[] {
    return this.all()
      .filter((movement) => Period.of(movement.occurredAt).equals(period) && filter.matches(movement))
      .sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
  }

  private all(): Movement[] {
    return [...this.added, ...this.seed()];
  }

  private seed(): Movement[] {
    const current = Period.of(now());
    const previous = current.previous();
    const at = (period: Period, day: number, hours: number, minutes: number) =>
      moment({ year: period.year, month: period.month, day, hours, minutes });
    const movement = (props: Omit<MovementProps, 'amount'> & { pesos: number }) =>
      new Movement({ ...props, amount: Money.of(props.pesos) });

    return [
      movement({
        id: 'mv-1',
        concept: 'Pago Arriendo',
        pesos: 850_000,
        kind: 'expense',
        tags: [mockFamily],
        detail: 'Servicios fijos',
        icon: 'arrow_outward',
        occurredAt: at(current, 1, 11, 30),
      }),
      movement({
        id: 'mv-2',
        concept: 'Abono Nómina Quincenal',
        pesos: 3_100_000,
        kind: 'income',
        tags: [],
        detail: 'Ingreso laboral',
        icon: 'arrow_downward',
        occurredAt: at(current, 5, 8, 15),
      }),
      movement({
        id: 'mv-3',
        concept: 'Factura de Energía (Luz)',
        pesos: 142_500,
        kind: 'expense',
        tags: [mockHome],
        detail: 'Enel Codensa',
        icon: 'bolt',
        occurredAt: at(current, 12, 10, 0),
      }),
      movement({
        id: 'mv-4',
        concept: 'Internet y Telefonía',
        pesos: 89_900,
        kind: 'expense',
        tags: [mockRental],
        detail: 'Claro Hogar',
        icon: 'wifi',
        occurredAt: at(current, 18, 9, 20),
      }),
      movement({
        id: 'mv-5',
        concept: 'Cobro Canon Arriendo',
        pesos: 1_450_000,
        kind: 'income',
        tags: [mockRental, mockFamily],
        detail: 'Ingreso arriendo',
        icon: 'key',
        occurredAt: at(current, 20, 14, 45),
      }),
      movement({
        id: 'mv-6',
        concept: 'Compra de Mercado',
        pesos: 320_000,
        kind: 'expense',
        tags: [mockFamily],
        detail: 'Supermercado',
        icon: 'shopping_cart',
        occurredAt: at(previous, 3, 17, 10),
      }),
      movement({
        id: 'mv-7',
        concept: 'Abono Nómina Mensual',
        pesos: 2_800_000,
        kind: 'income',
        tags: [],
        detail: 'Ingreso laboral',
        icon: 'arrow_downward',
        occurredAt: at(previous, 15, 8, 0),
      }),
    ];
  }
}
