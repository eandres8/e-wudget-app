import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';

export interface TagOption {
  id: string;
  name: string;
}

export interface KindOption {
  value: string;
  label: string;
  /** The colour of the dot beside the label. */
  dot?: 'success' | 'danger';
}

/**
 * MovementFilters - the body of the filters sheet: the kind of movement, the tags, and the
 * buttons that clear or apply the draft. It only reports choices; the view model keeps the draft.
 *
 * @level Organism
 * @composition ChoiceChip, Button
 */
@Component({
  selector: 'movement-filters',
  imports: [Button, ChoiceChip, Text, View],
  templateUrl: './movement-filters.html',
})
export class MovementFilters {
  readonly kinds = input.required<readonly KindOption[]>();
  readonly kind = input.required<string>();
  /** The tags to offer, besides "Todas las etiquetas". */
  readonly tags = input.required<readonly TagOption[]>();
  /** The ids of the tags chosen; none means all of them. */
  readonly tagIds = input<readonly string[]>([]);

  readonly kindChosen = output<string>();
  /** A tag was pressed: it is marked or unmarked. */
  readonly tagToggled = output<string>();
  /** "Todas las etiquetas" was pressed. */
  readonly tagsCleared = output<void>();
  readonly cleared = output<void>();
  readonly applied = output<void>();
}
