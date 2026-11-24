import { Component, booleanAttribute, computed, input, output } from '@angular/core';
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
  /** The small tile of a three-column grid: a lighter icon and label, no caption, and it takes the width it is given. */
  readonly compact = input(false, { transform: booleanAttribute });
  readonly press = output<void>();

  protected readonly tileClass = computed(() => {
    const layout = this.compact() ? 'rounded-md' : 'flex-1 rounded-lg';
    const look = this.selected()
      ? 'border-primary bg-primary'
      : this.compact()
        ? 'border-outline bg-surface-variant'
        : 'border-outline bg-surface';
    return `items-center gap-1 border p-2.5 ${layout} ${look}`;
  });
  protected readonly tone = computed(() => (this.selected() ? 'text-on-primary' : 'text-primary'));
  protected readonly labelClass = computed(
    () =>
      `font-body-semibold ${this.compact() ? 'text-[11px]' : 'text-label-sm'} ${
        this.selected() ? 'text-on-primary' : 'text-on-surface'
      }`,
  );
}
