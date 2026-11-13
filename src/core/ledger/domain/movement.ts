import {
  differenceInCalendarDays,
  formatDayMonth,
  formatTime12h,
  type Moment,
} from '../../shared/time/calendar.ts';
import { Money } from './money.ts';

export type MovementKind = 'income' | 'expense';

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

  get id(): string {
    return this.props.id;
  }
  get concept(): string {
    return this.props.concept;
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
