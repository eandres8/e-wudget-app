import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import type { SubscriptionStatus } from '@src/app/core/entities/card-subscription.ts';
import { StatusBadge, type StatusTone } from '@src/app/shared/atoms/status-badge/status-badge.ts';

/** The word and tone each state is shown with: the word carries the meaning, the tone reinforces it. */
export const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Activa', tone: 'success' },
  suspended: { label: 'Suspendida', tone: 'warning' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
};

/**
 * CardSubscriptionItem - one subscription: its name, when and how often it is charged, its value
 * and a badge with its state. The whole row is a button that emits `press`.
 *
 * @level Molecule
 * @composition StatusBadge
 * @example <card-subscription-item name="Netflix Plan Estándar" charge="Cobro día 10 · Mensual" amount="$44.900" status="active" (press)="open(id)" />
 */
@Component({
  selector: 'card-subscription-item',
  imports: [Pressable, StatusBadge, Text, View],
  templateUrl: './card-subscription-item.html',
})
export class CardSubscriptionItem {
  readonly name = input.required<string>();
  /** `Cobro día 10 · Mensual`, or `Cobro 25 Mar · Anual`. */
  readonly charge = input.required<string>();
  readonly amount = input.required<string>();
  readonly status = input.required<SubscriptionStatus>();

  readonly press = output<void>();

  protected readonly badge = computed(() => SUBSCRIPTION_STATUS[this.status()]);
}
