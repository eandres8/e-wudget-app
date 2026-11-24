import { Component, input, output } from "@angular/core";
import { Pressable, Text, View } from "@ng-native/components";
import { Icon } from "@src/app/shared/atoms/icon/icon.ts";
import { StatItem } from "@src/app/shared/molecules/stat-item/stat-item.ts";

/**
 * BalanceCard - the net of the visible period, with its income and expenses beneath it.
 *
 * @level Organism
 * @composition Icon, StatItem
 */
@Component({
  selector: "balance-card",
  imports: [Icon, Pressable, StatItem, Text, View],
  templateUrl: "./balance-card.html",
})
export class BalanceCard {
  /** Income minus expenses, already formatted, with its minus sign when negative. */
  readonly net = input.required<string>();
  readonly income = input.required<string>();
  readonly expense = input.required<string>();
  /** The month name: "Noviembre". */
  readonly month = input.required<string>();
  /** The period: "Noviembre 2026". */
  readonly period = input.required<string>();
  readonly hidden = input(false);
  readonly toggleVisibility = output<void>();
}
