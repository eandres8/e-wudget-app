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
 * @example <segmented-toggle [options]="kinds" [(selected)]="kind" />
 */
@Component({
  selector: 'segmented-toggle',
  imports: [Pressable, Text, View],
  templateUrl: './segmented-toggle.html',
})
export class SegmentedToggle {
  readonly options = input.required<readonly ToggleOption[]>();
  readonly selected = model.required<string>();
}
