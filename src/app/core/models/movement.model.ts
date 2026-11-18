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

/** The consolidated balance as it is stored. */
export interface BalanceModel {
  total: number | null;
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

export function toBalanceSummary(model: BalanceModel | null): BalanceSummary {
  return new BalanceSummary(
    Money.of(model?.total ?? 0),
    Money.of(model?.income ?? 0),
    Money.of(model?.expense ?? 0),
  );
}
