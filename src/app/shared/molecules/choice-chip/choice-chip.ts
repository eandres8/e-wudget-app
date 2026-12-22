import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';

/**
 * ChoiceChip - a selectable label, with an optional coloured dot. `pill` is the rounded one used
 * for categories and kinds; `box` is the squarer one used for filter options.
 *
 * @level Molecule
 * @composition Text
 * @example <choice-chip label="Ingresos" dot="success" [selected]="true" (press)="pick()" />
 */
@Component({
  selector: 'choice-chip',
  imports: [Pressable, Text, View],
  templateUrl: './choice-chip.html',
})
export class ChoiceChip {
  readonly label = input.required<string>();
  readonly selected = input(false);
  readonly shape = input<'pill' | 'box'>('pill');
  readonly dot = input<'success' | 'danger' | undefined>(undefined);
  /** Takes the width it is given and centres its label, instead of hugging it. */
  readonly fill = input(false, { transform: booleanAttribute });
  /** Cannot be pressed: it looks dimmed and reports no press. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly press = output<void>();

  protected readonly chipClass = computed(() => {
    const box = this.shape() === 'box';
    const shape = box ? 'rounded-lg px-3 py-2.5' : 'rounded-full px-3 py-2';
    const look = this.selected()
      ? box
        ? 'border-primary/40 bg-primary-container'
        : 'border-primary bg-primary'
      : 'border-outline/60 bg-surface-variant';
    const layout = this.fill() ? 'items-center justify-center' : 'self-start';
    const state = this.disabled() ? 'opacity-40' : '';
    return `flex-row gap-1.5 border ${shape} ${look} ${layout} ${state}`;
  });
  protected pressed(): void {
    if (!this.disabled()) this.press.emit();
  }

  protected readonly labelClass = computed(() => {
    const weight = this.selected() ? 'font-body-semibold' : 'font-body-medium';
    const tone = !this.selected()
      ? 'text-on-surface'
      : this.shape() === 'box'
        ? 'text-on-primary-container'
        : 'text-on-primary';
    return `${weight} text-label-sm ${tone}`;
  });
  protected readonly dotClass = computed(
    () => `h-2 w-2 rounded-full ${this.dot() === 'success' ? 'bg-success' : 'bg-danger'}`,
  );
}
