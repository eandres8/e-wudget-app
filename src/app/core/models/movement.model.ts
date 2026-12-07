import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementKind } from '@src/app/core/entities/movement.ts';

/** A movement as it is stored: plain columns, not yet an entity. */
export interface MovementModel {
  id: string;
  concept: string;
  amount: number;
  kind: MovementKind;
  group_name: string;
  detail: string;
  icon: string;
  occurred_at: number;
}

/** A period's totals as they are stored. */
export interface BalanceModel {
  income: number | null;
  expense: number | null;
}

export function toMovement(model: MovementModel): Movement {
  return new Movement({
    id: model.id,
    concept: model.concept,
    amount: Money.of(model.amount),
    kind: model.kind,
    group: model.group_name,
    detail: model.detail,
    icon: model.icon,
    occurredAt: new Date(model.occurred_at),
  });
}

/**
 * The statement that stores a movement, for whoever needs it alone or inside a transaction.
 * `payment` links it to the loan installment it paid.
 */
export function movementInsert(
  movement: Movement,
  payment?: { loanId: string; installmentNumber: number },
): { sql: string; params: (string | number | null)[] } {
  return {
    sql: `INSERT INTO movement
            (id, concept, amount, kind, group_name, detail, icon, occurred_at, loan_id, installment_number)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    params: [
      movement.id,
      movement.concept,
      movement.amount.pesos,
      movement.kind,
      movement.group,
      movement.detail,
      movement.icon,
      movement.occurredAt.getTime(),
      payment?.loanId ?? null,
      payment?.installmentNumber ?? null,
    ],
  };
}

export function toBalanceSummary(model: BalanceModel | null): BalanceSummary {
  return new BalanceSummary(
    Money.of(model?.income ?? 0),
    Money.of(model?.expense ?? 0),
  );
}
