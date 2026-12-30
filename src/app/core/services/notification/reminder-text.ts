import type { NotificationContent } from '@src/app/core/entities/app-notification.ts';
import { formatDayMonth } from '@src/app/core/utils/calendar.ts';

export interface ReminderText {
  title: string;
  body: string;
}

/**
 * What the system says about a notification. Never an amount: it is readable on a locked screen
 * and may have changed since it was scheduled. Nor that something is unpaid, which the app ignores.
 */
export function reminderText(content: NotificationContent): ReminderText {
  switch (content.kind) {
    case 'card-cutoff':
      return {
        title: `Fecha de corte: ${content.cardName}`,
        body: `Tu tarjeta •••• ${content.last4} corta el ${formatDayMonth(content.cutoffDate)}.`,
      };
    case 'card-payment':
      return {
        title: `Cuotas de ${content.cardName}`,
        body: `La fecha de pago de tu tarjeta •••• ${content.last4} es el ${formatDayMonth(content.dueDate)}.`,
      };
    case 'service-due':
      return {
        title: `Pago de ${content.serviceName}`,
        body: `La fecha estimada de vencimiento es el ${formatDayMonth(content.dueDate)}.`,
      };
    case 'subscription-charge':
      return {
        title: `Cobro previsto: ${content.subscriptionName}`,
        body: `Está previsto para el ${formatDayMonth(content.chargedAt)} en tu tarjeta ${content.cardName}.`,
      };
  }
}
