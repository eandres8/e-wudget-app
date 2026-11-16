import { Component, computed, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

export type BadgeTone = 'success' | 'danger' | 'neutral' | 'primary';

const TONES: Record<BadgeTone, { background: string; icon: string }> = {
  success: { background: 'bg-success/10', icon: 'text-success' },
  danger: { background: 'bg-danger/10', icon: 'text-danger' },
  neutral: { background: 'bg-surface-variant border border-outline/50', icon: 'text-on-surface' },
  primary: { background: 'bg-primary', icon: 'text-on-primary' },
};

/**
 * IconBadge - an icon inside a tinted circle.
 *
 * @level Molecule
 * @composition Icon
 * @example <app-icon-badge icon="bolt" tone="danger" [diameter]="44" />
 */
@Component({
  selector: 'app-icon-badge',
  imports: [Icon, View],
  template: `
    <view
      [class]="circleClass()"
      [style]="{ width: diameter(), height: diameter() }"
    >
      <app-icon [name]="icon()" [size]="iconSize()" [colorClass]="iconClass()" />
    </view>
  `,
})
export class IconBadge {
  readonly icon = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');
  readonly diameter = input(44);
  readonly iconSize = input(20);

  protected readonly circleClass = computed(
    () => `items-center justify-center rounded-full ${TONES[this.tone()].background}`,
  );
  protected readonly iconClass = computed(() => TONES[this.tone()].icon);
}
