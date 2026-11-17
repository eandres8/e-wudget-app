import { Component, input, output } from '@angular/core';
import { View } from '@ng-native/components';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { CustomEntryField } from '@src/app/shared/molecules/custom-entry-field.ts';
import { SelectableTile } from '@src/app/shared/molecules/selectable-tile.ts';
import { StepHero } from '@src/app/shared/molecules/step-hero.ts';

/**
 * ServicesStep - second step of the initial setup: pick the services paid every month,
 * in a two-column grid, or add one that is not in it.
 *
 * @level Organism
 * @composition StepHero, SelectableTile, CustomEntryField
 * @example <app-services-step [services]="services()" [selectedIds]="selected()" (toggled)="toggle($event)" (added)="add($event)" />
 */
@Component({
  selector: 'app-services-step',
  imports: [CustomEntryField, SelectableTile, StepHero, View],
  template: `
    <view class="gap-4">
      <app-step-hero
        icon="receipt_long"
        title="Servicios que debes pagar"
        description="Elige los servicios que pagas cada mes para dejarlos listos en tu panel."
      />
      <view class="flex-row flex-wrap gap-2.5">
        @for (service of services(); track service.id) {
          <view class="w-[48%]">
            <app-selectable-tile
              [icon]="service.icon"
              [title]="service.name"
              [selected]="selectedIds().has(service.id)"
              (toggle)="toggled.emit(service.id)"
            />
          </view>
        }
      </view>
      <app-custom-entry-field title="¿Otro servicio?" placeholder="Ej. Netflix, Gimnasio..." (added)="added.emit($event)" />
    </view>
  `,
})
export class ServicesStep {
  readonly services = input.required<readonly MonthlyService[]>();
  readonly selectedIds = input.required<ReadonlySet<string>>();
  readonly toggled = output<string>();
  readonly added = output<string>();
}
