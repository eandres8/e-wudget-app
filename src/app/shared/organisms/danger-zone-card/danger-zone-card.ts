import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * DangerZoneCard - a destructive action over a file, explained and set apart in red.
 *
 * @level Organism
 * @composition Icon, Button
 * @example <danger-zone-card fileName="ewudget.db" (confirm)="askToDelete()" />
 */
@Component({
  selector: 'danger-zone-card',
  imports: [Button, Icon, Text, View],
  templateUrl: './danger-zone-card.html',
})
export class DangerZoneCard {
  readonly fileName = input.required<string>();
  readonly confirm = output<void>();
}
