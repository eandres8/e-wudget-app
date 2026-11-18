import { Component, input, output } from '@angular/core';
import { Pressable, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * IconButton - a round button that holds only an icon, optionally with a notification dot.
 *
 * @level Molecule
 * @composition Icon
 * @example <icon-button icon="notifications" label="Notificaciones" [dot]="true" (press)="open()" />
 */
@Component({
  selector: 'icon-button',
  imports: [Icon, Pressable, View],
  templateUrl: './icon-button.html',
})
export class IconButton {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly dot = input(false);
  readonly press = output<void>();
}
