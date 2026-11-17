import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * StepHero - the introduction of a setup step: an icon in a circle, a headline and a sentence.
 *
 * @level Molecule
 * @composition Icon
 * @example <app-step-hero icon="home_work" title="¿Qué lugares administras?" description="Selecciona..." />
 */
@Component({
  selector: 'app-step-hero',
  imports: [Icon, Text, View],
  template: `
    <view class="gap-1">
      <view
        class="mb-2 h-12 w-12 items-center justify-center rounded-full border border-outline/60 bg-surface"
      >
        <app-icon [name]="icon()" [size]="26" colorClass="text-primary" />
      </view>
      <text accessibilityRole="header" class="font-display text-headline-md text-on-surface">{{ title() }}</text>
      <text class="text-body-md text-on-surface-variant">{{ description() }}</text>
    </view>
  `,
})
export class StepHero {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input('');
}
