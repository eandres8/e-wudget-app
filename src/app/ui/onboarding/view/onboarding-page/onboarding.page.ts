import { Component, inject, output } from '@angular/core';
import { OnboardingViewModel } from '@src/app/ui/onboarding/viewmodel/onboarding.view-model.ts';
import { GroupsStep } from '@src/app/shared/organisms/groups-step/groups-step.ts';
import { ServicesStep } from '@src/app/shared/organisms/services-step/services-step.ts';
import { WelcomeStep } from '@src/app/shared/organisms/welcome-step/welcome-step.ts';
import { OnboardingTemplate } from '@src/app/shared/templates/onboarding-template/onboarding-template.ts';

/** The initial setup, shown until it has been completed once. Emits `completed` when it is stored. */
@Component({
  selector: 'onboarding-page',
  imports: [OnboardingTemplate, WelcomeStep, GroupsStep, ServicesStep],
  providers: [OnboardingViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './onboarding.page.html',
})
export class OnboardingPage {
  protected readonly vm = inject(OnboardingViewModel);
  readonly completed = output<void>();

  constructor() {
    this.vm.onCompleted = () => this.completed.emit();
  }
}
