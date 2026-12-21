import { Component, computed, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import type { SubscriptionStatus } from '@src/app/core/entities/card-subscription.ts';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { StatusBadge } from '@src/app/shared/atoms/status-badge/status-badge.ts';
import { SUBSCRIPTION_STATUS } from '@src/app/shared/molecules/card-subscription-item/card-subscription-item.ts';

const STATE_TITLES: Record<SubscriptionStatus, string> = {
  active: 'Suscripción activa',
  suspended: 'Suscripción suspendida',
  cancelled: 'Suscripción cancelada',
};

/**
 * CardSubscriptionSheet - what the panel of a subscription holds: its name, state, recurring
 * value, frequency and charge date, and the actions its state allows. An active one offers
 * "Modificar", "Suspender" and "Cancelar"; a suspended one "Modificar", "Reanudar" and "Cancelar";
 * a cancelled one "Modificar" and "Reactivar". Figures arrive already formatted.
 *
 * @level Organism
 * @composition StatusBadge, Button
 * @example <card-subscription-sheet name="Netflix" status="active" amount="$44.900" frequency="Mensual" charge="Día 10 de cada mes" (modify)="vm.modifySubscription()" (suspend)="vm.suspendSubscription()" />
 */
@Component({
  selector: 'card-subscription-sheet',
  imports: [Button, StatusBadge, Text, View],
  templateUrl: './card-subscription-sheet.html',
})
export class CardSubscriptionSheet {
  readonly name = input.required<string>();
  readonly status = input.required<SubscriptionStatus>();
  readonly amount = input.required<string>();
  /** `Mensual` or `Anual`. */
  readonly frequency = input.required<string>();
  /** `Día 10 de cada mes`, or `25 de Marzo`. */
  readonly charge = input.required<string>();
  /** A change is being saved: the actions are locked. */
  readonly busy = input(false);
  /** Why the change failed. */
  readonly error = input('');

  readonly modify = output<void>();
  readonly suspend = output<void>();
  readonly resume = output<void>();
  readonly cancel = output<void>();
  readonly reactivate = output<void>();

  protected readonly badge = computed(() => SUBSCRIPTION_STATUS[this.status()]);
  protected readonly stateTitle = computed(() => STATE_TITLES[this.status()]);
}
