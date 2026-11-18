import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { StatItem } from '@src/app/shared/molecules/stat-item/stat-item.ts';

/**
 * BalanceCard - the consolidated balance, with this month's income and expenses beneath it.
 *
 * @level Organism
 * @composition Icon, StatItem
 */
@Component({
  selector: 'balance-card',
  imports: [Icon, Pressable, StatItem, Text, View],
  templateUrl: './balance-card.html',
})
export class BalanceCard {
  readonly total = input.required<string>();
  readonly income = input.required<string>();
  readonly expense = input.required<string>();
  readonly hidden = input(false);
  readonly toggleVisibility = output<void>();
}
