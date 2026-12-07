import { Component, computed, input, model } from '@angular/core';
import { TextInput } from '@ng-native/components';

/**
 * TextField - a single-line text box with the app's border and radius.
 *
 * @level Atom
 * @example <text-field placeholder="Ej. Enel" [(value)]="concept" />
 */
@Component({
  selector: 'text-field',
  imports: [TextInput],
  template: `
    <text-input
      [class]="fieldClass()"
      placeholderTextColor="#667085"
      [placeholder]="placeholder()"
      [keyboardType]="keyboardType()"
      [secureTextEntry]="secure()"
      [autoCapitalize]="autoCapitalize()"
      [autoCorrect]="autoCorrect()"
      [accessibilityLabel]="label()"
      [(value)]="value"
    />
  `,
})
export class TextField {
  readonly value = model('');
  readonly placeholder = input('');
  readonly label = input('');
  readonly secure = input(false);
  /** `'none'` for text that must be typed exactly, such as a file name. */
  readonly autoCapitalize = input<'none' | 'sentences' | 'words' | 'characters'>('sentences');
  readonly autoCorrect = input(true);
  readonly keyboardType = input<'default' | 'number-pad' | 'numeric'>('default');
  /** `background` sits on the page colour, for a sheet; `amount` is the large one, with room for a currency sign. */
  readonly variant = input<'default' | 'background' | 'amount'>('default');

  protected readonly fieldClass = computed(() => {
    const base = 'rounded-md border border-outline';
    switch (this.variant()) {
      case 'background':
        return `${base} bg-background px-4 py-3 font-body text-body-md text-on-surface`;
      case 'amount':
        return `${base} bg-background py-3 pl-10 pr-4 font-display text-headline-md text-primary`;
      default:
        return `${base} bg-surface-variant/70 px-3.5 py-2.5 font-body text-body-md text-on-surface`;
    }
  });
}
