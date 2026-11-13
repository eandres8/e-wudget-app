import { Component, input, model } from '@angular/core';
import { TextInput } from '@ng-native/components';

/**
 * TextField - a single-line text box with the app's border and radius.
 *
 * @level Atom
 * @example <app-text-field placeholder="Ej. Enel" [(value)]="concept" />
 */
@Component({
  selector: 'app-text-field',
  imports: [TextInput],
  template: `
    <text-input
      class="rounded-md border border-outline bg-surface px-4 py-3 font-body text-body-md text-on-surface"
      placeholderTextColor="#667085"
      [placeholder]="placeholder()"
      [keyboardType]="keyboardType()"
      [accessibilityLabel]="label()"
      [(value)]="value"
    />
  `,
})
export class TextField {
  readonly value = model('');
  readonly placeholder = input('');
  readonly label = input('');
  readonly keyboardType = input<'default' | 'number-pad' | 'numeric'>('default');
}
