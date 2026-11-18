import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Checkbox } from '@src/app/shared/atoms/checkbox/checkbox.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * SelectableTile - the stacked version of `SelectableRow`, for a two-column grid.
 *
 * @level Molecule
 * @composition Icon, Checkbox
 * @example <selectable-tile icon="bolt" title="Luz" [selected]="true" (toggle)="pick()" />
 */
@Component({
  selector: 'selectable-tile',
  imports: [Checkbox, Icon, Pressable, Text, View],
  templateUrl: './selectable-tile.html',
})
export class SelectableTile {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly selected = input(false);
  readonly toggle = output<void>();

  protected readonly tileClass = computed(
    () =>
      `gap-3 rounded-xl border p-3.5 bg-surface ${
        this.selected() ? 'border-primary' : 'border-outline'
      }`,
  );
}
