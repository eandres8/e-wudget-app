import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { monthAbbreviation } from '@src/app/core/utils/calendar.ts';

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

/**
 * MonthGrid - the twelve months of a year, one of them selected and some of them out of reach.
 *
 * @level Molecule
 * @composition Text
 * @example <month-grid [selected]="11" [disabledMonths]="[12]" (pick)="go($event)" />
 */
@Component({
  selector: 'month-grid',
  imports: [Pressable, Text, View],
  templateUrl: './month-grid.html',
})
export class MonthGrid {
  /** The selected month, 1 to 12, or undefined when it belongs to another year. */
  readonly selected = input<number | undefined>(undefined);
  /** Months, 1 to 12, that cannot be picked. */
  readonly disabledMonths = input<readonly number[]>([]);
  readonly pick = output<number>();

  protected readonly months = computed(() =>
    MONTHS.map((month) => ({
      month,
      label: monthAbbreviation(month),
      selected: month === this.selected(),
      disabled: this.disabledMonths().includes(month),
    })),
  );
}
