import { Component, input, model } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';

export interface ToggleOption {
  value: string;
  label: string;
}

/**
 * SegmentedToggle - two or three exclusive options side by side.
 *
 * @level Molecule
 * @composition Text
 * @example <app-segmented-toggle [options]="kinds" [(selected)]="kind" />
 */
@Component({
  selector: 'app-segmented-toggle',
  imports: [Pressable, Text, View],
  template: `
    <view class="flex-row gap-1 rounded-full bg-surface-variant p-1">
      @for (option of options(); track option.value) {
        <pressable
          accessibilityRole="button"
          [accessibilityLabel]="option.label"
          [accessibilityState]="{ selected: option.value === selected() }"
          class="flex-1 items-center rounded-full py-2.5"
          [class.bg-primary]="option.value === selected()"
          (press)="selected.set(option.value)"
        >
          <text
            class="font-body-semibold text-label-md"
            [class.text-on-primary]="option.value === selected()"
            [class.text-on-surface-variant]="option.value !== selected()"
          >
            {{ option.label }}
          </text>
        </pressable>
      }
    </view>
  `,
})
export class SegmentedToggle {
  readonly options = input.required<readonly ToggleOption[]>();
  readonly selected = model.required<string>();
}
