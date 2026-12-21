import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import type { SubscriptionStatus } from '@src/app/core/entities/card-subscription.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { CardSubscriptionItem } from '@src/app/shared/molecules/card-subscription-item/card-subscription-item.ts';

/** A subscription as the section draws it: figures already formatted. */
export interface CardSubscriptionRow {
  readonly id: string;
  readonly name: string;
  readonly charge: string;
  readonly amount: string;
  readonly status: SubscriptionStatus;
}

/**
 * CardSubscriptionsSection - "Suscripciones": the count of the active ones and the "Agregar"
 * action, one row per subscription in the order registered (suspended and cancelled ones too), a
 * line when there are none and a line when they could not be read.
 *
 * @level Organism
 * @composition CardSubscriptionItem, Icon
 * @example <card-subscriptions-section [rows]="vm.subscriptionRows()" [activeCount]="vm.activeSubscriptions()" (add)="subscriptionForm.open()" (open)="vm.openSubscription($event)" />
 */
@Component({
  selector: 'card-subscriptions-section',
  imports: [CardSubscriptionItem, Icon, Pressable, Text, View],
  templateUrl: './card-subscriptions-section.html',
})
export class CardSubscriptionsSection {
  readonly rows = input.required<readonly CardSubscriptionRow[]>();
  readonly activeCount = input.required<number>();
  /** The subscriptions could not be read. */
  readonly failed = input(false);

  readonly add = output<void>();
  /** The id of the subscription whose row was pressed. */
  readonly open = output<string>();
}
