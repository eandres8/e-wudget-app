import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

export interface ChoiceOption {
  id: string;
  label: string;
  icon: string;
  caption?: string;
}

/**
 * ChoiceTile - a selectable icon + label (+ caption), used for categories and places.
 *
 * @level Molecule
 * @composition Icon
 * @example <app-choice-tile icon="home" label="Mi Casa" caption="Residencia" [selected]="true" (press)="pick()" />
 */
@Component({
  selector: 'app-choice-tile',
  imports: [Icon, Pressable, Text, View],
  template: `
    <pressable
      accessibilityRole="radio"
      [accessibilityLabel]="label()"
      [accessibilityState]="{ selected: selected() }"
      [class]="tileClass()"
      (press)="press.emit()"
    >
      <app-icon [name]="icon()" [size]="22" [colorClass]="tone()" />
      <view class="items-center">
        <text [class]="labelClass()" numberOfLines="1">{{ label() }}</text>
        @if (caption()) {
          <text class="text-label-sm text-on-surface-variant" numberOfLines="1">{{ caption() }}</text>
        }
      </view>
    </pressable>
  `,
})
export class ChoiceTile {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly caption = input('');
  readonly selected = input(false);
  readonly press = output<void>();

  protected readonly tileClass = computed(
    () =>
      `flex-1 items-center gap-1 rounded-lg border p-2.5 ${
        this.selected() ? 'border-primary bg-primary' : 'border-outline bg-surface'
      }`,
  );
  protected readonly tone = computed(() => (this.selected() ? 'text-on-primary' : 'text-primary'));
  protected readonly labelClass = computed(
    () =>
      `font-body-semibold text-label-sm ${
        this.selected() ? 'text-on-primary' : 'text-on-surface'
      }`,
  );
}
