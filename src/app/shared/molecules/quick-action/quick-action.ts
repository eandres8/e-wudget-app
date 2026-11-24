import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * QuickAction - a pill with an icon and a short label on one line, for a shortcut row.
 *
 * @level Molecule
 * @composition Icon
 * @example <quick-action icon="tune" label="Filtros" [badge]="2" (press)="filters()" />
 */
@Component({
  selector: 'quick-action',
  imports: [Icon, Pressable, Text, View],
  templateUrl: './quick-action.html',
  host: { style: 'flex: 1' },
})
export class QuickAction {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly primary = input(false);
  /** A count shown after the label when it is above zero. */
  readonly badge = input(0);
  readonly press = output<void>();

  protected readonly containerClass = computed(() => {
    const base = 'flex-row items-center justify-center gap-2.5 rounded-full px-3 py-2.5 active:scale-95';
    return `${base} ${this.primary() ? 'bg-primary' : 'bg-surface-variant border border-outline/60'}`;
  });
  protected readonly textClass = computed(() => (this.primary() ? 'text-on-primary' : 'text-on-surface'));
  protected readonly labelClass = computed(() => `font-body-semibold text-label-md ${this.textClass()}`);
}
