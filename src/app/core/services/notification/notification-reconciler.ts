import { Injectable, Injector, effect, inject, untracked } from '@angular/core';
import { AppState } from '@ng-native/device';

import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import {
  planNotifications,
  upcomingReminders,
  type NotificationFacts,
} from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { reminderText } from '@src/app/core/services/notification/reminder-text.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Keeps the list of notifications and the reminders of the system in agreement with the data. Each
 * run works out everything that should exist and adjusts both, so it does not matter which change
 * asked for it, nor whether one is lost: the next launch runs again.
 */
@Injectable()
export class NotificationReconciler {
  private readonly injector = inject(Injector);
  private readonly app = inject(AppState);
  private readonly generation = inject(DatabaseGeneration);
  private readonly notifications = inject(NotificationService);
  private readonly scheduler = inject(NotificationScheduler);

  private readonly cards = inject(CreditCardRepository);
  private readonly purchases = inject(CardPurchaseRepository);
  private readonly subscriptions = inject(CardSubscriptionRepository);
  private readonly services = inject(ServiceRepository);
  private readonly movements = inject(MovementRepository);

  private readonly revisions = [
    inject(CreditCardService).revision,
    inject(CardPurchaseService).revision,
    inject(CardSubscriptionService).revision,
    inject(CatalogService).revision,
    inject(LedgerService).revision,
  ];

  private started = false;
  private running = false;
  /** Something changed during the run: however many times, one more run is enough. */
  private pending = false;
  /** The database the list belongs to; when it is recreated the list is emptied first. */
  private listGeneration = this.generation.value();

  /** Runs now and after every change that can affect a notification. Only the first call counts. */
  start(): void {
    if (this.started) return;
    this.started = true;
    // Callable from an effect, where creating another is not allowed.
    untracked(() => this.watch());
  }

  private watch(): void {
    effect(
      () => {
        for (const revision of this.revisions) revision();
        this.generation.value();
        this.scheduler.granted();
        this.scheduler.arrived();
        untracked(() => void this.request());
      },
      { injector: this.injector },
    );
    let wasActive = true;
    effect(
      () => {
        const active = this.app.active();
        if (active && !wasActive) untracked(() => void this.request());
        wasActive = active;
      },
      { injector: this.injector },
    );
  }

  private async request(): Promise<void> {
    this.pending = true;
    if (this.running) return;
    this.running = true;
    while (this.pending) {
      this.pending = false;
      const done = await attempt(() => this.run());
      const outcome = done.isOk ? done.data : done;
      if (!outcome.isOk) console.error('Notifications not updated', outcome.error);
    }
    this.running = false;
  }

  private async run(): Promise<Result<void>> {
    const generation = this.generation.value();
    if (generation !== this.listGeneration) {
      const cleared = await this.notifications.clear();
      if (!cleared.isOk) return cleared;
      this.listGeneration = generation;
    }

    // A failed read is not "there are no cards": nothing is written.
    const facts = await this.facts();
    if (!facts.isOk) return facts;

    const current = now();
    const planned = planNotifications(facts.data, current);
    const reminders = upcomingReminders(planned, current).map(({ id, at, content }) => ({
      id,
      at,
      ...reminderText(content),
    }));

    // Each on its own: a failure of the system does not keep the list from being updated.
    const listed = await this.notifications.reconcile(planned, current);
    const scheduled = await this.scheduler.replaceAll(reminders);
    return listed.isOk ? scheduled : listed;
  }

  private async facts(): Promise<Result<NotificationFacts>> {
    const [cards, purchases, services, servicePayments] = await Promise.all([
      this.cards.all(),
      this.purchases.all(),
      this.services.all(),
      this.movements.servicePayments(),
    ]);
    if (!cards.isOk) return cards;
    if (!purchases.isOk) return purchases;
    if (!services.isOk) return services;
    if (!servicePayments.isOk) return servicePayments;

    const subscriptions: CardSubscription[] = [];
    for (const card of cards.data) {
      const ofCard = await this.subscriptions.ofCard(card.id);
      if (!ofCard.isOk) return ofCard;
      subscriptions.push(...ofCard.data);
    }
    return Result.ok({
      cards: cards.data,
      purchases: purchases.data,
      subscriptions,
      services: services.data,
      servicePayments: servicePayments.data,
    });
  }
}
