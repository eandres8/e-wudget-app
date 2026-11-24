import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * PeriodStepper - an arrow back, the period with a chevron that opens its picker, and an arrow forward.
 *
 * @level Molecule
 * @composition Icon
 * @example <period-stepper label="Noviembre 2026" [nextDisabled]="true" (previous)="back()" (next)="forward()" (toggle)="open()" />
 */
@Component({
  selector: 'period-stepper',
  imports: [Icon, Pressable, Text, View],
  templateUrl: './period-stepper.html',
})
export class PeriodStepper {
  readonly label = input.required<string>();
  readonly expanded = input(false);
  readonly previousDisabled = input(false);
  readonly nextDisabled = input(false);
  readonly previous = output<void>();
  readonly next = output<void>();
  readonly toggle = output<void>();
}
