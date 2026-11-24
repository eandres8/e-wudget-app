import { Injectable, computed, signal } from '@angular/core';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { now } from '@src/app/core/utils/calendar.ts';

/**
 * What the dashboard is showing: the period and the filter. It lives in the root injector, outside
 * the page, so it survives the page being destroyed on the way to Ajustes. It is never stored on
 * disk: a cold start begins on the current month with no filter.
 */
@Injectable({ providedIn: 'root' })
export class DashboardSessionViewModel {
  private readonly selected = signal(Period.of(now()));
  private readonly applied = signal(MovementFilter.none);
  private readonly oldest = signal<Period | undefined>(undefined);

  readonly period = this.selected.asReadonly();
  readonly filter = this.applied.asReadonly();

  /** The lowest period that can be shown: the month of the first movement, else the current one. */
  readonly earliest = computed(() => this.oldest() ?? this.latest());
  readonly canGoPrevious = computed(() => this.period().isAfter(this.earliest()));
  readonly canGoNext = computed(() => this.period().isBefore(this.latest()));

  /** The highest period that can be shown: the current month, read from the clock each time. */
  latest(): Period {
    return Period.of(now());
  }

  /** Sets the month of the first movement, which bounds how far back the user can go. */
  setFirstPeriod(period: Period | undefined): void {
    this.oldest.set(period);
  }

  previousPeriod(): void {
    this.goTo(this.period().previous());
  }

  nextPeriod(): void {
    this.goTo(this.period().next());
  }

  /** Shows the period, unless it lies outside `[earliest, current month]`. */
  goTo(period: Period): void {
    if (period.isBefore(this.earliest()) || period.isAfter(this.latest())) return;
    this.selected.set(period);
  }

  goToCurrent(): void {
    this.selected.set(this.latest());
  }

  apply(filter: MovementFilter): void {
    this.applied.set(filter);
  }

  clearFilters(): void {
    this.applied.set(MovementFilter.none);
  }
}
