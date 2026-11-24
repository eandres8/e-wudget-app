import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { SegmentedToggle, type ToggleOption } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';
import { SelectableRow } from '@src/app/shared/molecules/selectable-row/selectable-row.ts';

/**
 * MovementFilters - the body of the filters sheet: the kind of movement, the place, and the
 * buttons that clear or apply the draft. It only reports choices; the view model keeps the draft.
 *
 * @level Organism
 * @composition SegmentedToggle, SelectableRow, Button
 */
@Component({
  selector: 'movement-filters',
  imports: [Button, SegmentedToggle, SelectableRow, Text, View],
  templateUrl: './movement-filters.html',
})
export class MovementFilters {
  readonly kinds = input.required<readonly ToggleOption[]>();
  readonly kind = input.required<string>();
  /** The names of the places to offer, besides "Todos los lugares". */
  readonly groups = input.required<readonly string[]>();
  /** The chosen place, or undefined for all of them. */
  readonly group = input<string | undefined>(undefined);

  readonly kindChosen = output<string>();
  readonly groupChosen = output<string | undefined>();
  readonly cleared = output<void>();
  readonly applied = output<void>();
}
