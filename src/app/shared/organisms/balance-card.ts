import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';
import { StatItem } from '@src/app/shared/molecules/stat-item.ts';

/**
 * BalanceCard - the consolidated balance, with this month's income and expenses beneath it.
 *
 * @level Organism
 * @composition Icon, StatItem
 */
@Component({
  selector: 'app-balance-card',
  imports: [Icon, Pressable, StatItem, Text, View],
  template: `
    <view class="items-center rounded-xl border border-card-border bg-surface p-6 shadow-card">
      <pressable
        accessibilityRole="button"
        accessibilityLabel="Ocultar o ver saldo"
        class="absolute right-5 top-5 p-1"
        (press)="toggleVisibility.emit()"
      >
        <app-icon
          [name]="hidden() ? 'visibility_off' : 'visibility'"
          [size]="18"
          colorClass="text-on-surface-variant"
        />
      </pressable>

      <text class="mb-1.5 font-body text-body-sm text-on-surface-variant">
        Balance total disponible
      </text>
      <text class="font-display text-display-lg-mobile text-primary">{{ total() }}</text>

      <view
        class="mt-2 flex-row items-center gap-1.5 rounded-full border border-card-border bg-surface-variant px-3 py-1"
      >
        <app-icon name="account_balance_wallet" [size]="14" colorClass="text-secondary" />
        <text class="font-body-medium text-label-sm text-secondary">Total consolidado</text>
      </view>

      <view class="mt-5 w-full flex-row gap-3 border-t border-card-border pt-4">
        <app-stat-item
          icon="arrow_downward"
          tone="success"
          label="Ingresos mes"
          [value]="income()"
        />
        <app-stat-item icon="arrow_upward" tone="danger" label="Egresos mes" [value]="expense()" />
      </view>
    </view>
  `,
})
export class BalanceCard {
  readonly total = input.required<string>();
  readonly income = input.required<string>();
  readonly expense = input.required<string>();
  readonly hidden = input(false);
  readonly toggleVisibility = output<void>();
}
