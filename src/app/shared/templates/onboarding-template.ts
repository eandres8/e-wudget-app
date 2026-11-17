import { Component, input, output } from '@angular/core';
import { SafeAreaView, ScrollView, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button.ts';
import { StepProgress } from '@src/app/shared/molecules/step-progress.ts';

/**
 * OnboardingTemplate - the initial setup's skeleton: progress on top, the step projected in a
 * scrolling area, and the actions pinned at the bottom.
 *
 * @level Template
 * @composition StepProgress, Button
 */
@Component({
  selector: 'app-onboarding-template',
  imports: [Button, SafeAreaView, ScrollView, StepProgress, Text, View],
  host: { style: 'flex: 1' },
  template: `
    <safe-area-view class="flex-1 bg-background">
      <view class="px-6 pt-gutter-md">
        <app-step-progress [step]="step()" [total]="total()" />
      </view>
      <scroll-view class="flex-1" contentContainerClass="px-6 pb-gutter-xl pt-gutter-lg">
        <ng-content />
      </scroll-view>
      <view class="gap-2 border-t border-outline/40 bg-background px-6 pb-gutter-md pt-gutter-lg">
        @if (error()) {
          <text accessibilityRole="alert" class="text-center text-body-sm text-danger">{{ error() }}</text>
        }
        <app-button
          [label]="primaryLabel()"
          icon="arrow_forward"
          [disabled]="busy()"
          (press)="next.emit()"
        />
        @if (backLabel()) {
          <app-button [label]="backLabel()" variant="ghost" (press)="back.emit()" />
        }
        <text class="text-center text-body-sm text-on-surface-variant">
          Podrás cambiar o agregar más opciones después en Ajustes
        </text>
      </view>
    </safe-area-view>
  `,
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
