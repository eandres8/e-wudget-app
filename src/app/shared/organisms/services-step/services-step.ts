import { Component, input, output } from "@angular/core";
import { View } from "@ng-native/components";
import type { MonthlyService } from "@src/app/core/entities/monthly-service.ts";
import { CustomEntryField } from "@src/app/shared/molecules/custom-entry-field/custom-entry-field.ts";
import { SelectableTile } from "@src/app/shared/molecules/selectable-tile/selectable-tile.ts";
import { StepHero } from "@src/app/shared/molecules/step-hero/step-hero.ts";

/**
 * ServicesStep - second step of the initial setup: pick the services paid every month,
 * in a two-column grid, or add one that is not in it.
 *
 * @level Organism
 * @composition StepHero, SelectableTile, CustomEntryField
 * @example <services-step [services]="services()" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: "services-step",
  imports: [CustomEntryField, SelectableTile, StepHero, View],
  templateUrl: "./services-step.html",
})
export class ServicesStep {
  readonly services = input.required<readonly MonthlyService[]>();
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
