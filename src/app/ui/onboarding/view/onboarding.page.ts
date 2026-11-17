import { Component, inject, output } from '@angular/core';
import { OnboardingViewModel } from '@src/app/ui/onboarding/viewmodel/onboarding.view-model.ts';
import { PlacesStep } from '@src/app/shared/organisms/places-step.ts';
import { ServicesStep } from '@src/app/shared/organisms/services-step.ts';
import { OnboardingTemplate } from '@src/app/shared/templates/onboarding-template.ts';

/** The initial setup, shown until it has been completed once. Emits `completed` when it is stored. */
@Component({
  selector: 'app-onboarding-page',
  imports: [OnboardingTemplate, PlacesStep, ServicesStep],
  providers: [OnboardingViewModel],
  host: { style: 'flex: 1' },
  template: `
    <app-onboarding-template
      [step]="vm.step()"
      [total]="vm.total"
      [primaryLabel]="vm.primaryLabel()"
      [backLabel]="vm.backLabel()"
      [busy]="vm.submitting()"
      [error]="vm.error()"
      (next)="vm.next()"
      (back)="vm.back()"
    >
      @if (vm.step() === 1) {
        <app-places-step
          [places]="vm.places()"
          [selectedIds]="vm.selectedPlaceIds()"
          (toggled)="vm.togglePlace($event)"
          (added)="vm.addPlace($event)"
        />
      } @else {
        <app-services-step
          [services]="vm.services()"
          [selectedIds]="vm.selectedServiceIds()"
          (toggled)="vm.toggleService($event)"
          (added)="vm.addService($event)"
        />
      }
    </app-onboarding-template>
  `,
})
export class OnboardingPage {
  protected readonly vm = inject(OnboardingViewModel);
  readonly completed = output<void>();

  constructor() {
    this.vm.onCompleted = () => this.completed.emit();
  }
}
