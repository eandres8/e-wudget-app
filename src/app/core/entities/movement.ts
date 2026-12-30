import {
  differenceInCalendarDays,
  formatDayMonth,
  formatTime12h,
  type Moment,
} from '@src/app/core/utils/calendar.ts';
import { Money } from '@src/app/core/entities/money.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import { MAX_MOVEMENT_TAGS } from '@src/app/core/constants/system-tags.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';

export type MovementKind = 'income' | 'expense';

/** What the user decides when registering a movement; the rest is derived. */
export interface MovementRegistration {
  kind: MovementKind;
  concept: string;
  amount: Money;
  category: MovementCategory;
  /** 0 to 3 tags, in the order they were marked. */
  tags: readonly Tag[];
  /** The monthly service it pays. Only an expense can pay one. */
  service?: MonthlyService;
  /** Who it was paid to, or what it was for. Falls back to the service, then to the category. */
  detail?: string;
}

export interface MovementProps {
  id: string;
  concept: string;
  amount: Money;
  kind: MovementKind;
  /** 0 to 3 tags, in the order they were marked: "Comida", "Casa". */
  tags: readonly Tag[];
  /** Who it was paid to, or what it was for: "Enel Codensa", "Ingreso laboral". */
  detail: string;
  occurredAt: Moment;
  /** Material Symbols name that illustrates the concept. */
  icon: string;
  /** The id of the monthly service it pays, if any. */
  serviceId?: string;
}

/** Entity: one income or expense recorded with up to three tags. */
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

    const service = registration.service;
    if (service && registration.kind === 'income') {
      throw new Error('Un ingreso no puede pagar un servicio');
    }

    const tags = registration.tags;
    if (tags.length > MAX_MOVEMENT_TAGS) {
      throw new Error(`A movement carries at most ${MAX_MOVEMENT_TAGS} tags`);
    }
    if (new Set(tags.map((tag) => tag.id)).size !== tags.length) {
      throw new Error('A movement cannot repeat a tag');
    }

    return new Movement({
      id,
      concept,
      amount: registration.amount,
      kind: registration.kind,
      tags,
      detail: registration.detail?.trim() || service?.name || registration.category.label,
      occurredAt: at,
      icon: registration.category.icon,
      serviceId: service?.id,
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
  get tags(): readonly Tag[] {
    return this.props.tags;
  }
  get detail(): string {
    return this.props.detail;
  }
  get icon(): string {
    return this.props.icon;
  }
  get serviceId(): string | undefined {
    return this.props.serviceId;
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
