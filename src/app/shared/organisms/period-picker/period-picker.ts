import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { LayoutAnimation } from '@ng-native/device';
import { Period } from '@src/app/core/entities/period.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { MonthGrid } from '@src/app/shared/molecules/month-grid/month-grid.ts';
import { PeriodStepper } from '@src/app/shared/molecules/period-stepper/period-stepper.ts';

/**
 * PeriodPicker - the month stepper, and under it a year and month panel that opens by pushing
 * down whatever follows. Picking a month applies at once and closes the panel.
 *
 * @level Organism
 * @composition PeriodStepper, MonthGrid, Icon
 */
@Component({
  selector: 'period-picker',
  imports: [Icon, MonthGrid, PeriodStepper, Pressable, Text, View],
  templateUrl: './period-picker.html',
})
export class PeriodPicker {
  private readonly layout = inject(LayoutAnimation);

  readonly period = input.required<Period>();
  /** The lowest period that can be picked. */
  readonly earliest = input.required<Period>();
  /** The highest period that can be picked. */
  readonly latest = input.required<Period>();

  readonly previous = output<void>();
  readonly next = output<void>();
  readonly picked = output<Period>();
  readonly current = output<void>();

  protected readonly open = signal(false);
  private readonly shownYear = signal<number | undefined>(undefined);

  protected readonly year = computed(() => this.shownYear() ?? this.period().year);
  protected readonly selectedMonth = computed(() =>
    this.year() === this.period().year ? this.period().month : undefined,
  );
  protected readonly disabledMonths = computed(() =>
    Array.from({ length: 12 }, (_, index) => index + 1).filter((month) => {
      const candidate = Period.from(this.year(), month);
      return candidate.isBefore(this.earliest()) || candidate.isAfter(this.latest());
    }),
  );
  protected readonly canGoPreviousYear = computed(() => this.year() > this.earliest().year);
  protected readonly canGoNextYear = computed(() => this.year() < this.latest().year);
  protected readonly canGoPrevious = computed(() => this.period().isAfter(this.earliest()));
  protected readonly canGoNext = computed(() => this.period().isBefore(this.latest()));

  protected toggle(): void {
    if (this.open()) return this.close();
    this.shownYear.set(this.period().year);
    void this.layout.animate(() => this.open.set(true));
  }

  protected close(): void {
    void this.layout.animate(() => this.open.set(false));
  }

  protected stepYear(delta: number): void {
    this.shownYear.set(this.year() + delta);
  }

  protected pick(month: number): void {
    this.picked.emit(Period.from(this.year(), month));
    this.close();
  }

  protected goToCurrent(): void {
    this.current.emit();
    this.close();
  }
}
