import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

const LOOKS: Record<StatusTone, { box: string; text: string }> = {
  success: { box: 'bg-success/10', text: 'text-success' },
  warning: { box: 'bg-warning/10', text: 'text-warning' },
  danger: { box: 'bg-danger/10', text: 'text-danger' },
  neutral: { box: 'bg-on-surface-variant/10', text: 'text-on-surface-variant' },
};

/**
 * StatusBadge - a small pill with a word and a tone, to tell the state of something at a glance.
 * The word always carries the meaning; the colour only reinforces it.
 *
 * @level Atom
 * @example <status-badge label="En mora" tone="danger" />
 */
@Component({
  selector: 'status-badge',
  imports: [Text, View],
  template: `
    <view [class]="boxClass()">
      <text [class]="textClass()">{{ label() }}</text>
    </view>
  `,
})
export class StatusBadge {
  readonly label = input.required<string>();
  readonly tone = input<StatusTone>('success');

  protected readonly boxClass = computed(
    () => `self-start rounded-full px-2.5 py-0.5 ${LOOKS[this.tone()].box}`,
  );
  protected readonly textClass = computed(
    () => `font-body-semibold text-label-sm ${LOOKS[this.tone()].text}`,
  );
}
