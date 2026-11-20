import { Component, input, model } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

export interface ToggleOption {
  value: string;
  label: string;
  icon?: string;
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
}
