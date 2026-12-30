import { Component, input, model } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';
import type { ChoiceOption } from '@src/app/shared/molecules/choice-tile/choice-tile.ts';

/**
 * ChipSelect - at most one chip chosen out of several. Pressing another moves the choice, and
 * pressing the chosen one clears it. An optional hint goes underneath.
 *
 * @level Molecule
 * @composition ChoiceChip, Text
 * @example <chip-select [options]="services" hint="Elige uno" [(selected)]="serviceId" />
 */
@Component({
  selector: 'chip-select',
  imports: [ChoiceChip, Text, View],
  templateUrl: './chip-select.html',
})
export class ChipSelect {
  readonly options = input.required<readonly ChoiceOption[]>();
  /** The id chosen, or undefined while there is none. */
  readonly selected = model<string | undefined>(undefined);
  readonly hint = input('');

  protected toggle(id: string): void {
    this.selected.update((current) => (current === id ? undefined : id));
  }
}
