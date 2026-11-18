import { Component, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * QuickAction - a round icon over a short label, for a shortcut grid.
 *
 * @level Molecule
 * @composition IconBadge
 * @example <quick-action icon="add" label="Registrar" [primary]="true" (press)="register()" />
 */
@Component({
  selector: 'quick-action',
  imports: [IconBadge, Pressable, Text],
  templateUrl: './quick-action.html',
})
export class QuickAction {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly primary = input(false);
  readonly press = output<void>();
}
