import { Injectable } from '@angular/core';

import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { ServicePaymentEstimate } from '@src/app/core/entities/service-payment-estimate.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { addMonths, daysAgo, nextDayOfMonth } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Three demo notifications, one of each kind, dated from today. The app uses it too until there is
 * a real source. The card ids are those of the mock cards.
 */
@Injectable()
export class MockNotificationRepository extends NotificationRepository {
  async all(): Promise<Result<readonly AppNotification[]>> {
    const notifications: AppNotification[] = [];
    for (const result of demos()) {
      if (!result.isOk) return result;
      notifications.push(result.data);
    }
    return Result.ok(notifications);
  }
}

function demos(): Result<AppNotification>[] {
  const today = daysAgo(0, { hours: 8, minutes: 0 });

  return [
    AppNotification.cardCutoff(
      { id: 'cutoff-nu', occurredAt: today, isRead: false },
      {
        cardId: 'nu',
        cardName: 'Nu Mastercard',
        last4: '0042',
        cutoffDate: today,
        dueDate: nextDayOfMonth(25, today),
        balance: Money.of(1_180_000),
      },
    ),
    serviceDue(),
    AppNotification.subscriptionCharge(
      { id: 'charge-netflix', occurredAt: daysAgo(2, { hours: 7, minutes: 0 }), isRead: true },
      {
        subscriptionId: 'netflix',
        subscriptionName: 'Netflix',
        cardId: 'bancolombia',
        cardName: 'Bancolombia Black',
        last4: '4821',
        amount: Money.of(44_900),
        chargedAt: daysAgo(2, { hours: 7, minutes: 0 }),
      },
    ),
  ];
}

/** Due tomorrow: the sample history ends a month before. */
function serviceDue(): Result<AppNotification> {
  const tomorrow = daysAgo(-1, { hours: 0, minutes: 0 });
  const estimate = ServicePaymentEstimate.from(
    [165_000, 180_000, 190_200].map((pesos, index) => ({
      paidAt: addMonths(tomorrow, index - 3),
      amount: Money.of(pesos),
    })),
  );
  if (!estimate.isOk) return estimate;

  return AppNotification.serviceDue(
    { id: 'due-luz', occurredAt: daysAgo(1, { hours: 9, minutes: 0 }), isRead: false },
    {
      serviceId: 'luz',
      serviceName: 'Luz / Energía',
      icon: 'bolt',
      dueDate: estimate.data.dueDate,
      estimatedAmount: estimate.data.amount,
    },
  );
}
