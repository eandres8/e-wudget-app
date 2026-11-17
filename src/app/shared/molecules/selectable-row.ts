import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Checkbox } from '@src/app/shared/atoms/checkbox.ts';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * SelectableRow - an icon, a title and a subtitle, with a checkbox at the end. One tap toggles it.
 *
 * @level Molecule
 * @composition Icon, Checkbox
 * @example <app-selectable-row icon="home" title="Mi Casa" subtitle="Residencia" [selected]="true" (toggle)="pick()" />
 */
@Component({
  selector: 'app-selectable-row',
  imports: [Checkbox, Icon, Pressable, Text, View],
  template: `
    <pressable
      accessibilityRole="checkbox"
      [accessibilityLabel]="title()"
      [accessibilityState]="{ checked: selected() }"
      [class]="rowClass()"
      (press)="toggle.emit()"
    >
      <view class="flex-1 flex-row items-center gap-3">
        <view class="h-10 w-10 items-center justify-center rounded-full bg-surface-variant">
          <app-icon [name]="icon()" [size]="22" colorClass="text-primary" />
        </view>
        <view class="flex-1">
          <text class="font-display-semibold text-body-md text-on-surface" numberOfLines="1">{{ title() }}</text>
          <text class="text-body-sm text-on-surface-variant" numberOfLines="1">{{ subtitle() }}</text>
        </view>
      </view>
      <app-checkbox [checked]="selected()" />
    </pressable>
  `,
})
export class SelectableRow {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly selected = input(false);
  readonly toggle = output<void>();

  protected readonly rowClass = computed(
    () =>
      `flex-row items-center justify-between rounded-xl border p-3.5 bg-surface ${
        this.selected() ? 'border-primary' : 'border-outline'
      }`,
  );
}
