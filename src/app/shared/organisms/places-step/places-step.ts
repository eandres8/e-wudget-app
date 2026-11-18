import { Component, input, output } from '@angular/core';
import { View } from '@ng-native/components';
import type { Place } from '@src/app/core/entities/place.ts';
import { CustomEntryField } from '@src/app/shared/molecules/custom-entry-field/custom-entry-field.ts';
import { SelectableRow } from '@src/app/shared/molecules/selectable-row/selectable-row.ts';
import { StepHero } from '@src/app/shared/molecules/step-hero/step-hero.ts';

/**
 * PlacesStep - first step of the initial setup: pick the places whose bills the user pays,
 * or add one that is not in the list.
 *
 * @level Organism
 * @composition StepHero, SelectableRow, CustomEntryField
 * @example <places-step [places]="places()" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: 'places-step',
  imports: [CustomEntryField, SelectableRow, StepHero, View],
  templateUrl: './places-step.html',
})
export class PlacesStep {
  readonly places = input.required<readonly Place[]>();
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
