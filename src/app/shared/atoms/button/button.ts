import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';

import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'danger' | 'danger-soft';

const LOOKS: Record<ButtonVariant, { box: string; ghostPadding: string; text: string }> = {
  primary: { box: 'bg-primary', ghostPadding: 'py-4', text: 'text-on-primary' },
  ghost: { box: '', ghostPadding: 'py-2.5', text: 'text-secondary' },
  outline: { box: 'bg-surface border border-outline', ghostPadding: 'py-3', text: 'text-on-surface' },
  danger: { box: 'bg-danger', ghostPadding: 'py-4', text: 'text-on-danger' },
  'danger-soft': { box: 'bg-danger/10 border border-danger/30', ghostPadding: 'py-3', text: 'text-danger' },
};

/**
 * Button - a full-width pill. `primary` is the filled call to action, `ghost` the quiet one, `outline` a bordered one and `danger`/`danger-soft` the destructive ones.
 *
 * @level Atom
 * @composition Icon
 * @example <button label="Registrar" icon="check" (press)="save()"></button>
 */
@Component({
  selector: 'button',
  imports: [Icon, Pressable, Text],
  templateUrl: './button.html',
})
export class Button {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  readonly variant = input<ButtonVariant>('primary');
  readonly compact = input(false);
  readonly disabled = input(false);
  readonly press = output<void>();

  protected readonly containerClass = computed(() => {
    const base = 'flex-row items-center justify-center gap-2 rounded-full active:opacity-90';
    const { box, ghostPadding } = LOOKS[this.variant()];
    const padding = this.compact() ? 'py-2.5 px-3' : ghostPadding;
    return `${base} ${box} ${padding} ${this.disabled() ? 'opacity-50' : ''}`;
  });
  protected readonly textClass = computed(() => LOOKS[this.variant()].text);
  protected readonly labelClass = computed(() => {
    const weight = this.variant() === 'ghost' ? 'font-body-medium text-label-md' : this.compact() ? 'font-body-semibold text-label-md' : 'font-body-semibold text-label-lg';
    return `${weight} ${this.textClass()}`;
  });

  protected onPress(): void {
    if (!this.disabled()) this.press.emit();
  }
}
