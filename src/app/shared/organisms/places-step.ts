import { Component, input, output } from '@angular/core';
import { View } from '@ng-native/components';
import type { Place } from '@src/app/core/entities/place.ts';
import { CustomEntryField } from '@src/app/shared/molecules/custom-entry-field.ts';
import { SelectableRow } from '@src/app/shared/molecules/selectable-row.ts';
import { StepHero } from '@src/app/shared/molecules/step-hero.ts';

/**
 * PlacesStep - first step of the initial setup: pick the places whose bills the user pays,
 * or add one that is not in the list.
 *
 * @level Organism
 * @composition StepHero, SelectableRow, CustomEntryField
 * @example <app-places-step [places]="places()" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: 'app-places-step',
  imports: [CustomEntryField, SelectableRow, StepHero, View],
  template: `
    <view class="gap-4">
      <app-step-hero
        icon="home_work"
        title="¿Qué lugares administras?"
        description="Selecciona o agrega los inmuebles de los cuales pagas cuentas, facturas o arriendos mes a mes."
      />
      <view class="gap-2.5">
        @for (place of places(); track place.id) {
          <app-selectable-row
            [icon]="place.icon"
            [title]="place.name"
            [subtitle]="place.description"
            [selected]="selectedIds().has(place.id)"
            (toggle)="toggled.emit(place.id)"
          />
        }
      </view>
      <app-custom-entry-field title="¿Otro lugar?" placeholder="Ej. Finca, Oficina..." (added)="added.emit($event)" />
    </view>
  `,
})
export class PlacesStep {
  readonly places = input.required<readonly Place[]>();
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
