import { Component, input, output } from "@angular/core";
import { Pressable, Text, View } from "@ng-native/components";

import { MovementItem } from "@src/app/shared/molecules/movement-item/movement-item.ts";

export interface MovementRow {
  id: string;
  concept: string;
  icon: string;
  income: boolean;
  group: string;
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
  selector: "recent-movements",
  imports: [MovementItem, Pressable, Text, View],
  templateUrl: "./recent-movements.html",
})
export class RecentMovements {
  readonly rows = input.required<readonly MovementRow[]>();
  readonly seeAll = output<void>();
}
