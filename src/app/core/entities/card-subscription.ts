import { Money } from '@src/app/core/entities/money.ts';
import { type Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

export type SubscriptionFrequency = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'suspended' | 'cancelled';

export const SUBSCRIPTION_FREQUENCIES: readonly SubscriptionFrequency[] = ['monthly', 'yearly'];

/** What the user decides about a subscription charged to a card. */
export interface CardSubscriptionTerms {
  name: string;
  amount: Money;
  frequency: SubscriptionFrequency;
  /** The day of the month it is charged, 1 to 31. */
  chargeDay: number;
  /** 1 to 12; only a yearly subscription has one. */
  chargeMonth?: number;
}

export interface CardSubscriptionProps extends CardSubscriptionTerms {
  id: string;
  cardId: string;
  status: SubscriptionStatus;
  createdAt: Moment;
}

const fail = (message: string) => Result.fail(new Error(message));

const isInRange = (value: number | undefined, max: number): boolean =>
  value !== undefined && Number.isInteger(value) && value >= 1 && value <= max;

function checkTerms(terms: CardSubscriptionTerms): Result<CardSubscriptionTerms> {
  const name = terms.name.trim();
  if (!name) return fail('Ingresa el nombre del servicio');
  if (!SUBSCRIPTION_FREQUENCIES.includes(terms.frequency)) return fail('Elige la frecuencia de la suscripción');
  if (!terms.amount.isPositive) return fail('El valor debe ser mayor que cero');
  if (!isInRange(terms.chargeDay, 31)) return fail('El día de cobro debe estar entre 1 y 31');
  if (terms.frequency === 'monthly') return Result.ok({ ...terms, name, chargeMonth: undefined });
  if (!isInRange(terms.chargeMonth, 12)) return fail('El mes de cobro debe estar entre 1 y 12');
  return Result.ok({ ...terms, name });
}

/**
 * A recurring charge on a card. Immutable: a change of state returns a new subscription with the
 * same data. It is never counted in the card's balance.
 */
export class CardSubscription {
  constructor(private readonly props: CardSubscriptionProps) {}

  /** A new subscription, active. A missing or invalid datum fails. */
  static register(terms: CardSubscriptionTerms, id: string, cardId: string, at: Moment): Result<CardSubscription> {
    const checked = checkTerms(terms);
    if (!checked.isOk) return checked;
    return Result.ok(new CardSubscription({ ...checked.data, id, cardId, status: 'active', createdAt: at }));
  }

  /** The same subscription with new terms; its state stays. */
  update(terms: CardSubscriptionTerms): Result<CardSubscription> {
    const checked = checkTerms(terms);
    if (!checked.isOk) return checked;
    return Result.ok(new CardSubscription({ ...this.props, ...checked.data }));
  }

  suspend(): Result<CardSubscription> {
    return this.moveTo('suspended', ['active'], 'Solo se puede suspender una suscripción activa');
  }

  resume(): Result<CardSubscription> {
    return this.moveTo('active', ['suspended'], 'Solo se puede reanudar una suscripción suspendida');
  }

  cancel(): Result<CardSubscription> {
    return this.moveTo('cancelled', ['active', 'suspended'], 'La suscripción ya está cancelada');
  }

  reactivate(): Result<CardSubscription> {
    return this.moveTo('active', ['cancelled'], 'Solo se puede reactivar una suscripción cancelada');
  }

  private moveTo(
    status: SubscriptionStatus,
    from: readonly SubscriptionStatus[],
    message: string,
  ): Result<CardSubscription> {
    if (!from.includes(this.props.status)) return fail(message);
    return Result.ok(new CardSubscription({ ...this.props, status }));
  }

  get id(): string {
    return this.props.id;
  }
  get cardId(): string {
    return this.props.cardId;
  }
  get name(): string {
    return this.props.name;
  }
  get amount(): Money {
    return this.props.amount;
  }
  get frequency(): SubscriptionFrequency {
    return this.props.frequency;
  }
  get chargeDay(): number {
    return this.props.chargeDay;
  }
  get chargeMonth(): number | undefined {
    return this.props.chargeMonth;
  }
  get status(): SubscriptionStatus {
    return this.props.status;
  }
  get createdAt(): Moment {
    return this.props.createdAt;
  }
}
