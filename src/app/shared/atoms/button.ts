import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * Button - a full-width pill. `primary` is the filled call to action, `ghost` the quiet one.
 *
 * @level Atom
 * @composition Icon
 * @example <app-button label="Registrar" icon="check" (press)="save()" />
 */
@Component({
  selector: 'app-button',
  imports: [Icon, Pressable, Text],
  template: `
    <pressable
      accessibilityRole="button"
      [accessibilityLabel]="label()"
      [accessibilityState]="{ disabled: disabled() }"
      [class]="containerClass()"
      (press)="onPress()"
    >
      @if (icon(); as name) {
        <app-icon [name]="name" [size]="20" [colorClass]="textClass()" />
      }
      <text [class]="labelClass()">{{ label() }}</text>
    </pressable>
  `,
})
export class Button {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  readonly variant = input<'primary' | 'ghost'>('primary');
  readonly disabled = input(false);
  readonly press = output<void>();

  protected readonly containerClass = computed(() => {
    const base = 'flex-row items-center justify-center gap-2 rounded-full active:opacity-90';
    const look = this.variant() === 'primary' ? 'bg-primary py-4' : 'py-2.5';
    return `${base} ${look} ${this.disabled() ? 'opacity-50' : ''}`;
  });
  protected readonly textClass = computed(() =>
    this.variant() === 'primary' ? 'text-on-primary' : 'text-secondary',
  );
  protected readonly labelClass = computed(() =>
    this.variant() === 'primary'
      ? 'font-body-semibold text-label-lg text-on-primary'
      : 'font-body-medium text-label-md text-secondary',
  );

  protected onPress(): void {
    if (!this.disabled()) this.press.emit();
  }
}
