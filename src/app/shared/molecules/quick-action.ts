import { Component, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge.ts';

/**
 * QuickAction - a round icon over a short label, for a shortcut grid.
 *
 * @level Molecule
 * @composition IconBadge
 * @example <app-quick-action icon="add" label="Registrar" [primary]="true" (press)="register()" />
 */
@Component({
  selector: 'app-quick-action',
  imports: [IconBadge, Pressable, Text],
  template: `
    <pressable
      accessibilityRole="button"
      [accessibilityLabel]="label()"
      class="items-center gap-1.5 active:scale-95"
      (press)="press.emit()"
    >
      <app-icon-badge
        [icon]="icon()"
        [tone]="primary() ? 'primary' : 'neutral'"
        [diameter]="52"
        [iconSize]="primary() ? 24 : 22"
      />
      <text class="font-body-medium text-label-sm text-on-surface">{{ label() }}</text>
    </pressable>
  `,
})
export class QuickAction {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly primary = input(false);
  readonly press = output<void>();
}
