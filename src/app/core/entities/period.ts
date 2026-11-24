import {
  addMonths,
  monthName,
  moment,
  startOfMonth,
  type Moment,
} from '@src/app/core/utils/calendar.ts';

/** Value object: a calendar month. Immutable and compared by value. */
export class Period {
  private constructor(
    readonly year: number,
    /** 1 to 12. */
    readonly month: number,
  ) {}

  static of(value: Moment): Period {
    return new Period(value.getFullYear(), value.getMonth() + 1);
  }

  static from(year: number, month: number): Period {
    return Period.of(moment({ year, month, day: 1 }));
  }

  /** Midnight on the first day of the month. */
  get start(): Moment {
    return startOfMonth(moment({ year: this.year, month: this.month, day: 1 }));
  }

  /** Midnight on the first day of the next month: the range is `[start, end)`. */
  get end(): Moment {
    return addMonths(this.start, 1);
  }

  /** `Noviembre 2026`. */
  get label(): string {
    return `${monthName(this.month)} ${this.year}`;
  }

  get monthName(): string {
    return monthName(this.month);
  }

  previous(): Period {
    return Period.of(addMonths(this.start, -1));
  }

  next(): Period {
    return Period.of(this.end);
  }

  isCurrent(at: Moment): boolean {
    return this.equals(Period.of(at));
  }

  isBefore(other: Period): boolean {
    return this.index < other.index;
  }

  isAfter(other: Period): boolean {
    return this.index > other.index;
  }

  equals(other: Period): boolean {
    return this.index === other.index;
  }

  private get index(): number {
    return this.year * 12 + this.month;
  }
}
