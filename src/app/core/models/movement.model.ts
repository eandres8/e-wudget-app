import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementKind } from '@src/app/core/entities/movement.ts';
import type { ServicePayment } from '@src/app/core/entities/service-payment-estimate.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import type { TagModel } from '@src/app/core/models/tag.model.ts';
import { toTag } from '@src/app/core/models/tag.model.ts';

/** A movement as it is stored: plain columns, not yet an entity. */
export interface MovementModel {
  id: string;
  concept: string;
  amount: number;
  kind: MovementKind;
  detail: string;
  icon: string;
  occurred_at: number;
  service_id: string | null;
}

/** A payment of a monthly service as it is stored: the columns of its movement that matter. */
export interface ServicePaymentModel {
  service_id: string;
  amount: number;
  occurred_at: number;
}

/** A period's totals as they are stored. */
export interface BalanceModel {
  income: number | null;
  expense: number | null;
}

/** A link between a movement and one of its tags, joined with the tag's columns. */
export interface MovementTagModel extends TagModel {
  movement_id: string;
  position: number;
}

/** The tags of each movement, in the order they were marked, from the joined link rows. */
export function tagsByMovement(rows: readonly MovementTagModel[]): Map<string, Tag[]> {
  const byMovement = new Map<string, Tag[]>();
  for (const row of [...rows].sort((a, b) => a.position - b.position)) {
    byMovement.set(row.movement_id, [...(byMovement.get(row.movement_id) ?? []), toTag(row)]);
  }
  return byMovement;
}

/** The payments of each service, by its id, in the order of the rows. */
export function paymentsByService(rows: readonly ServicePaymentModel[]): Map<string, ServicePayment[]> {
  const byService = new Map<string, ServicePayment[]>();
  for (const row of rows) {
    const payments = byService.get(row.service_id) ?? [];
    payments.push({ paidAt: new Date(row.occurred_at), amount: Money.of(row.amount) });
    byService.set(row.service_id, payments);
  }
  return byService;
}

export function toMovement(model: MovementModel, tags: readonly Tag[] = []): Movement {
  return new Movement({
    id: model.id,
    concept: model.concept,
    amount: Money.of(model.amount),
    kind: model.kind,
    tags,
    detail: model.detail,
    icon: model.icon,
    occurredAt: new Date(model.occurred_at),
    serviceId: model.service_id ?? undefined,
  });
}

export type Statement = { sql: string; params: (string | number | null)[] };

/**
 * The statements that store a movement and its tag links, for whoever needs them alone or inside a
 * transaction. `payment` links the movement to the loan installment it paid.
 */
export function movementInsert(
  movement: Movement,
  payment?: { loanId: string; installmentNumber: number },
): Statement[] {
  return [
    {
      sql: `INSERT INTO movement
              (id, concept, amount, kind, detail, icon, occurred_at, service_id, loan_id, installment_number)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [
        movement.id,
        movement.concept,
        movement.amount.pesos,
        movement.kind,
        movement.detail,
        movement.icon,
        movement.occurredAt.getTime(),
        movement.serviceId ?? null,
        payment?.loanId ?? null,
        payment?.installmentNumber ?? null,
      ],
    },
    ...movement.tags.map((tag, position) => ({
      sql: 'INSERT INTO movement_tag_link (movement_id, tag_id, position) VALUES (?, ?, ?)',
      params: [movement.id, tag.id, position],
    })),
  ];
}

export function toBalanceSummary(model: BalanceModel | null): BalanceSummary {
  return new BalanceSummary(
    Money.of(model?.income ?? 0),
    Money.of(model?.expense ?? 0),
  );
}
