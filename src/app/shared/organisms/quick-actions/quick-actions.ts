import { Component, output } from "@angular/core";
import { View } from "@ng-native/components";
import { QuickAction } from "@src/app/shared/molecules/quick-action/quick-action.ts";

/**
 * QuickActions - the shortcut row under the balance.
 *
 * @level Organism
 * @composition QuickAction
 */
@Component({
  selector: "quick-actions",
  imports: [QuickAction, View],
  template: `
    <view
      class="flex-row justify-between rounded-xl border border-card-border bg-surface p-4"
    >
      <quick-action
        icon="add"
        label="Registrar"
        [primary]="true"
        (press)="register.emit()"
      />
      <quick-action
        icon="receipt_long"
        label="Servicios"
        (press)="services.emit()"
      />
      <quick-action icon="note_add" label="Factura" (press)="invoice.emit()" />
      <quick-action
        icon="bar_chart"
        label="Análisis"
        (press)="analytics.emit()"
      />
    </view>
  `,
})
export class QuickActions {
  readonly register = output<void>();
  readonly services = output<void>();
  readonly invoice = output<void>();
  readonly analytics = output<void>();
}
