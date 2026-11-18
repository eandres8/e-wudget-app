import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * StepProgress - the step's number in a circle, "Paso N de M" and a bar showing how far along.
 *
 * @level Molecule
 * @example <step-progress [step]="1" [total]="2" />
 */
@Component({
  selector: 'step-progress',
  imports: [Text, View],
  templateUrl: './step-progress.html',
})
export class StepProgress {
  readonly step = input.required<number>();
  readonly total = input.required<number>();

  protected readonly percent = computed(() => `${Math.round((this.step() / this.total()) * 100)}%`);
}
