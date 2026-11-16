import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { MovementItem } from '@src/app/shared/molecules/movement-item.ts';

export interface MovementRow {
  id: string;
  concept: string;
  icon: string;
  income: boolean;
  place: string;
  when: string;
  amount: string;
  detail: string;
}

/**
 * RecentMovements - the latest movements, with a link to all of them.
 *
 * @level Organism
 * @composition MovementItem
 */
@Component({
  selector: 'app-recent-movements',
  imports: [MovementItem, Pressable, Text, View],
  template: `
    <view class="gap-3">
      <view class="flex-row items-center justify-between px-1">
        <text class="font-display-semibold text-headline-sm text-on-surface">Movimientos</text>
        <pressable accessibilityRole="button" (press)="seeAll.emit()">
          <text class="font-body-medium text-label-md text-secondary">Ver todos</text>
        </pressable>
      </view>
      <view class="gap-2.5">
        @for (row of rows(); track row.id) {
          <app-movement-item
            [concept]="row.concept"
            [icon]="row.icon"
            [income]="row.income"
            [place]="row.place"
            [when]="row.when"
            [amount]="row.amount"
            [detail]="row.detail"
          />
        }
      </view>
    </view>
  `,
})
export class RecentMovements {
  readonly rows = input.required<readonly MovementRow[]>();
  readonly seeAll = output<void>();
}
