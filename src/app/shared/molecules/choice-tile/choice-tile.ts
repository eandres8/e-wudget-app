import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

export interface ChoiceOption {
  id: string;
  label: string;
  icon: string;
  caption?: string;
}

/**
 * ChoiceTile - a selectable icon + label (+ caption), used for categories and groups.
 *
 * @level Molecule
 * @composition Icon
 * @example <choice-tile icon="home" label="Mi Casa" caption="Residencia" [selected]="true" (press)="pick()" />
 */
@Component({
  selector: 'choice-tile',
  imports: [Icon, Pressable, Text, View],
  templateUrl: './choice-tile.html',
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
