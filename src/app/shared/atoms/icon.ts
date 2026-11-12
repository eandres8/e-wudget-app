import { Component, input } from '@angular/core';
import { Text } from '@ng-native/components';

/**
 * Icon - a Material Symbols glyph, drawn by name through the font's ligatures.
 *
 * @level Atom
 * @example <app-icon name="home" [size]="20" colorClass="text-primary" />
 */
@Component({
  selector: 'app-icon',
  imports: [Text],
  template: `
    <text
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      [class]="colorClass()"
      [style]="{ fontFamily: 'MaterialSymbolsOutlined_400Regular', fontSize: size(), lineHeight: size() }"
    >
      {{ name() }}
    </text>
  `,
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input(20);
  readonly colorClass = input('text-on-surface');
}
