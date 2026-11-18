import { Component, input, output } from '@angular/core';
import { View } from '@ng-native/components';
import type { Group } from '@src/app/core/entities/group.ts';
import { CustomEntryField } from '@src/app/shared/molecules/custom-entry-field/custom-entry-field.ts';
import { SelectableRow } from '@src/app/shared/molecules/selectable-row/selectable-row.ts';
import { StepHero } from '@src/app/shared/molecules/step-hero/step-hero.ts';

/**
 * GroupsStep - first step of the initial setup: pick the groups whose bills the user pays,
 * or add one that is not in the list.
 *
 * @level Organism
 * @composition StepHero, SelectableRow, CustomEntryField
 * @example <groups-step [groups]="groups()" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: 'groups-step',
  imports: [CustomEntryField, SelectableRow, StepHero, View],
  templateUrl: './groups-step.html',
})
export class GroupsStep {
  readonly groups = input.required<readonly Group[]>();
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
