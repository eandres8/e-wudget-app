import { Component, input, output } from '@angular/core';
import { Pressable, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * IconButton - a round button that holds only an icon, optionally with a notification dot.
 *
 * @level Molecule
 * @composition Icon
 * @example <app-icon-button icon="notifications" label="Notificaciones" [dot]="true" (press)="open()" />
 */
@Component({
  selector: 'app-icon-button',
  imports: [Icon, Pressable, View],
  template: `
    <pressable
      accessibilityRole="button"
      [accessibilityLabel]="label()"
      class="h-10 w-10 items-center justify-center rounded-full border border-outline/70 bg-surface active:bg-surface-variant"
      (press)="press.emit()"
    >
      <app-icon [name]="icon()" [size]="20" />
      @if (dot()) {
        <view class="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-danger" />
      }
    </pressable>
  `,
})
export class IconButton {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly dot = input(false);
  readonly press = output<void>();
}
