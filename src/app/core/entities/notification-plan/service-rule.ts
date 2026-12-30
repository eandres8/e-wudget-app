import type { NotificationFacts, PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { monthKey, remindersOf } from '@src/app/core/entities/notification-plan/plan-dates.ts';
import { ServicePaymentEstimate } from '@src/app/core/entities/service-payment-estimate.ts';
import { atTime } from '@src/app/core/utils/calendar.ts';

/**
 * The next estimated payment of each service with payments, and only that one: a new payment
 * replaces it by the following.
 */
export function planServicesDue(facts: NotificationFacts): readonly PlannedNotification[] {
  return facts.services.flatMap((service): PlannedNotification[] => {
    const payments = facts.servicePayments.get(service.id) ?? [];
    const estimate = ServicePaymentEstimate.from(payments);
    if (!estimate.isOk) return [];

    const dueDate = atTime(estimate.data.dueDate, { hours: 0, minutes: 0 });
    return [
      {
        id: `service-due:${service.id}:${monthKey(dueDate)}`,
        eventOn: dueDate,
        reminders: remindersOf(dueDate, [3, 0]),
        since: new Date(Math.max(...payments.map(({ paidAt }) => paidAt.getTime()))),
        content: {
          kind: 'service-due',
          serviceId: service.id,
          serviceName: service.name,
          icon: service.icon,
          dueDate,
          estimatedAmount: estimate.data.amount,
        },
      },
    ];
  });
}
