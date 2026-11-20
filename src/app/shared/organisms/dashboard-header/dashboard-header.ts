import { Component, input, output } from "@angular/core";
import { Text, View } from "@ng-native/components";
import { IconBadge } from "@src/app/shared/molecules/icon-badge/icon-badge.ts";
import { IconButton } from "@src/app/shared/molecules/icon-button/icon-button.ts";

/**
 * DashboardHeader - avatar and greeting on the left, notifications on the right.
 *
 * @level Organism
 * @composition IconBadge, IconButton
 */
@Component({
  selector: "dashboard-header",
  imports: [IconBadge, IconButton, Text, View],
  templateUrl: "./dashboard-header.html",
})
export class DashboardHeader {
  readonly name = input.required<string>();
  readonly hasNotifications = input(false);
  readonly notificationsPress = output<void>();
}
