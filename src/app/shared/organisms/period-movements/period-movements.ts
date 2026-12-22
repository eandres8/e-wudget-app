import { Component, input, output } from "@angular/core";
import { Pressable, Text, View } from "@ng-native/components";

import { MovementItem } from "@src/app/shared/molecules/movement-item/movement-item.ts";

export interface MovementRow {
  id: string;
  concept: string;
  icon: string;
  income: boolean;
  tags: readonly string[];
  when: string;
  amount: string;
  detail: string;
}

/**
 * PeriodMovements - every movement of the visible period, with how many there are, a way to clear
 * the filters and an empty state.
 *
 * @level Organism
 * @composition MovementItem
 */
@Component({
  selector: "period-movements",
  imports: [MovementItem, Pressable, Text, View],
  templateUrl: "./period-movements.html",
})
export class PeriodMovements {
  readonly rows = input.required<readonly MovementRow[]>();
  readonly filtered = input(false);
  readonly clearFilters = output<void>();
}
