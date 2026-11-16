import {
  differenceInCalendarDays,
  formatDayMonth,
  formatTime12h,
  type Moment,
} from '@src/app/core/utils/calendar.ts';
import { Money } from '@src/app/core/entities/money.ts';
import type { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import type { Place } from '@src/app/core/entities/place.ts';

export type MovementKind = 'income' | 'expense';

/** What the user decides when registering a movement; the rest is derived. */
export interface MovementRegistration {
  kind: MovementKind;
  concept: string;
  amount: Money;
  category: MovementCategory;
  place: Place;
  /** Who it was paid to, or what it was for. Falls back to the category. */
  detail?: string;
}

export interface MovementProps {
  id: string;
  concept: string;
  amount: Money;
  kind: MovementKind;
  /** The property the money belongs to: "Mi Casa", "Apto Arrendado". */
  place: string;
  /** Who it was paid to, or what it was for: "Enel Codensa", "Ingreso laboral". */
  detail: string;
  occurredAt: Moment;
  /** Material Symbols name that illustrates the concept. */
  icon: string;
}

/** Entity: one income or expense recorded against a place. */
export class Movement {
  constructor(private readonly props: MovementProps) {
    if (!props.amount.isPositive) throw new Error('A movement amount must be positive');
  }

  /** The only way to record a new movement: enforces what a valid registration is. */
  static register(registration: MovementRegistration, id: string, at: Moment): Movement {
    const concept = registration.concept.trim();
    if (!concept) throw new Error('A movement needs a concept');
    if (registration.category.kind !== registration.kind) {
      throw new Error('The category does not belong to this kind of movement');
    }

    return new Movement({
      id,
      concept,
      amount: registration.amount,
      kind: registration.kind,
      place: registration.place.name,
      detail: registration.detail?.trim() || registration.category.label,
      occurredAt: at,
      icon: registration.category.icon,
    });
  }

  get id(): string {
    return this.props.id;
  }
  get concept(): string {
    return this.props.concept;
  }
  get amount(): Money {
    return this.props.amount;
  }
  get kind(): MovementKind {
    return this.props.kind;
  }
  get place(): string {
    return this.props.place;
  }
  get detail(): string {
    return this.props.detail;
  }
  get icon(): string {
    return this.props.icon;
  }
  get occurredAt(): Moment {
    return this.props.occurredAt;
  }
  get isIncome(): boolean {
    return this.props.kind === 'income';
  }

  /** Positive for an income, negative for an expense. */
  get signedAmount(): Money {
    return this.isIncome ? this.props.amount : this.props.amount.negate();
  }

  /** "Hoy, 11:30 am", "Ayer, 8:15 am", or "08 Nov" for anything older. */
  describeWhen(now: Moment): string {
    const daysAgo = differenceInCalendarDays(now, this.occurredAt);
    const time = formatTime12h(this.occurredAt);

    if (daysAgo === 0) return `Hoy, ${time}`;
    if (daysAgo === 1) return `Ayer, ${time}`;
    return formatDayMonth(this.occurredAt);
  }
}
