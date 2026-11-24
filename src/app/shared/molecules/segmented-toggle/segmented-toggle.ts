import { Component, input, model } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

export interface ToggleOption {
  value: string;
  label: string;
  icon?: string;
  /** Gives the chosen option a white pill with this accent, instead of the filled primary one. */
  tone?: 'danger' | 'success';
}

/**
 * SegmentedToggle - two or three exclusive options side by side.
 *
 * @level Molecule
 * @composition Icon, Text
 * @example <segmented-toggle [options]="kinds" [(selected)]="kind" />
 */
@Component({
  selector: 'segmented-toggle',
  imports: [Icon, Pressable, Text, View],
  templateUrl: './segmented-toggle.html',
})
export class SegmentedToggle {
  readonly options = input.required<readonly ToggleOption[]>();
  readonly selected = model.required<string>();

  protected toneClass(option: ToggleOption): string {
    if (option.value !== this.selected()) return 'text-on-surface-variant';
    if (option.tone) return option.tone === 'danger' ? 'text-danger' : 'text-success';
    return 'text-on-primary';
  }

  protected labelClass(option: ToggleOption): string {
    const chosen = option.value === this.selected();
    const weight = chosen ? 'font-body-semibold' : 'font-body-medium';
    return `${option.tone ? 'text-label-md' : 'text-label-sm'} ${weight} ${this.toneClass(option)}`;
  }
}
