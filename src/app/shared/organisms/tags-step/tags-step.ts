import { Component, input, output } from "@angular/core";
import { Text, View } from "@ng-native/components";
import type { Tag } from "@src/app/core/entities/tag.ts";
import { CatalogRow } from "@src/app/shared/molecules/catalog-row/catalog-row.ts";
import { CustomEntryField } from "@src/app/shared/molecules/custom-entry-field/custom-entry-field.ts";
import { SelectableRow } from "@src/app/shared/molecules/selectable-row/selectable-row.ts";
import { StepHero } from "@src/app/shared/molecules/step-hero/step-hero.ts";

/**
 * TagsStep - second step of the initial setup: pick the tags to classify movements with, or add
 * one that is not in the list. None is needed. Below, the system's tags, for information only.
 *
 * @level Organism
 * @composition StepHero, SelectableRow, CustomEntryField, CatalogRow
 * @example <tags-step [tags]="tags()" [systemTags]="system" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: "tags-step",
  imports: [CatalogRow, CustomEntryField, SelectableRow, StepHero, Text, View],
  templateUrl: "./tags-step.html",
})
export class TagsStep {
  readonly tags = input.required<readonly Tag[]>();
  /** The tags the system owns: shown, never selectable or editable. */
  readonly systemTags = input<readonly Tag[]>([]);
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
