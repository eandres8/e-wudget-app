import { Component, input, model } from '@angular/core';
import { Pressable, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * IconPicker - a grid of icons where exactly one is chosen.
 *
 * @level Molecule
 * @composition Icon
 * @example <icon-picker [icons]="groupIcons" [(selected)]="icon" />
 */
@Component({
  selector: 'icon-picker',
  imports: [Icon, Pressable, View],
  templateUrl: './icon-picker.html',
})
export class IconPicker {
  readonly icons = input.required<readonly string[]>();
  readonly selected = model.required<string>();
}
