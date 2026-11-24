import { Component, input, output } from "@angular/core";
import { View } from "@ng-native/components";
import { QuickAction } from "@src/app/shared/molecules/quick-action/quick-action.ts";

/**
 * QuickActions - the shortcut row under the balance: register a movement, and open the filters.
 *
 * @level Organism
 * @composition QuickAction
 */
@Component({
  selector: "quick-actions",
  imports: [QuickAction, View],
  template: `
    <view
      class="flex-row gap-2.5 rounded-xl border border-card-border bg-surface p-2.5"
    >
      <quick-action
        icon="add"
        label="Registrar"
        [primary]="true"
        (press)="register.emit()"
      />
      <quick-action
        icon="tune"
        label="Filtros"
        [badge]="activeFilters()"
        (press)="filters.emit()"
      />
    </view>
  `,
})
export class QuickActions {
  /** How many filters are applied; shown as a badge on "Filtros". */
  readonly activeFilters = input(0);
  readonly register = output<void>();
  readonly filters = output<void>();
}
