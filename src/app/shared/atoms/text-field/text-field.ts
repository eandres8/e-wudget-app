import { Component, input, model } from '@angular/core';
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
      class="rounded-md border border-outline bg-surface-variant/70 px-3.5 py-2.5 font-body text-body-md text-on-surface"
      placeholderTextColor="#667085"
      [placeholder]="placeholder()"
      [keyboardType]="keyboardType()"
      [secureTextEntry]="secure()"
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
  readonly keyboardType = input<'default' | 'number-pad' | 'numeric'>('default');
}
