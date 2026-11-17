import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Checkbox } from '@src/app/shared/atoms/checkbox.ts';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * SelectableTile - the stacked version of `SelectableRow`, for a two-column grid.
 *
 * @level Molecule
 * @composition Icon, Checkbox
 * @example <app-selectable-tile icon="bolt" title="Luz" [selected]="true" (toggle)="pick()" />
 */
@Component({
  selector: 'app-selectable-tile',
  imports: [Checkbox, Icon, Pressable, Text, View],
  template: `
    <pressable
      accessibilityRole="checkbox"
      [accessibilityLabel]="title()"
      [accessibilityState]="{ checked: selected() }"
      [class]="tileClass()"
      (press)="toggle.emit()"
    >
      <view class="flex-row items-center justify-between">
        <view class="h-9 w-9 items-center justify-center rounded-full bg-surface-variant">
          <app-icon [name]="icon()" [size]="20" colorClass="text-primary" />
        </view>
        <app-checkbox [checked]="selected()" />
      </view>
      <text class="font-display-semibold text-body-md text-on-surface" numberOfLines="1">{{ title() }}</text>
    </pressable>
  `,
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
