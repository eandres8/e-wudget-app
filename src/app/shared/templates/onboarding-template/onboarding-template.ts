import { Component, input, output } from '@angular/core';
import { SafeAreaView, ScrollView, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { StepProgress } from '@src/app/shared/molecules/step-progress/step-progress.ts';

/**
 * OnboardingTemplate - the initial setup's skeleton: progress on top, the step projected in a
 * scrolling area, and the actions pinned at the bottom.
 *
 * @level Template
 * @composition StepProgress, Button
 */
@Component({
  selector: 'onboarding-template',
  imports: [Button, SafeAreaView, ScrollView, StepProgress, Text, View],
  host: { style: 'flex: 1' },
  templateUrl: './onboarding-template.html',
})
export class OnboardingTemplate {
  readonly step = input.required<number>();
  readonly total = input.required<number>();
  readonly primaryLabel = input.required<string>();
  /** Empty on the first step, where there is nowhere to go back to. */
  readonly backLabel = input('');
  readonly busy = input(false);
  readonly error = input('');
  readonly next = output<void>();
  readonly back = output<void>();
}
