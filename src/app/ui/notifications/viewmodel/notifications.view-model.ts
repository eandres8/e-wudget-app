import { PlatformLocation } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { NativeNavigation, type NativePlatformLocation } from '@ng-native/router';
import type { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { differenceInCalendarDays, formatDayMonth, formatTime12h, now, type Moment } from '@src/app/core/utils/calendar.ts';
import type { NotificationRow } from '@src/app/shared/molecules/notification-item/notification-item.ts';
import type { NotificationFilter } from '@src/app/shared/organisms/notification-list/notification-list.ts';

const describeMoment = (value: Moment, current: Moment): string => {
  const days = differenceInCalendarDays(current, value);
  if (days <= 0) return `Hoy, ${formatTime12h(value)}`;
  return days === 1 ? 'Ayer' : `Hace ${days} d`;
};

/** What each kind of notification says. */
const textsOf = ({ content }: AppNotification) => {
  switch (content.kind) {
    case 'card-cutoff': {
      const card = `${content.cardName} •••• ${content.last4}`;
      const balance = content.balance.format();
      return {
        icon: 'credit_card',
        tone: 'primary' as const,
        category: 'Tarjetas',
        title: `Fecha de corte: ${card}`,
        preview: `Saldo ${balance}`,
        description: `El ${formatDayMonth(content.cutoffDate)} cierra el ciclo de facturación con un saldo utilizado de ${balance}. Fecha límite de pago: ${formatDayMonth(content.dueDate)}.`,
        action: 'Ver tarjeta',
      };
    }
    case 'service-due': {
      const due = formatDayMonth(content.dueDate);
      const amount = `aprox. ${content.estimatedAmount.format()}`;
      return {
        icon: content.icon,
        tone: 'neutral' as const,
        category: 'Servicios',
        title: `${content.serviceName} vence el ${due}`,
        preview: amount,
        description: `Fecha estimada de vencimiento: ${due}. Valor estimado: ${amount}.`,
      };
    }
    case 'subscription-charge': {
      const card = `${content.cardName} •••• ${content.last4}`;
      const amount = content.amount.format();
      return {
        icon: 'subscriptions',
        tone: 'neutral' as const,
        category: 'Suscripciones',
        title: `Cargo confirmado: ${content.subscriptionName} (${amount})`,
        preview: card,
        description: `Se cargaron ${amount} de ${content.subscriptionName} el ${formatDayMonth(content.chargedAt)} a tu tarjeta ${card}.`,
        action: 'Ver suscripción',
      };
    }
  }
};

/** What the notifications screen shows and does. */
@Injectable()
export class NotificationsViewModel {
  private readonly service = inject(NotificationService);
  private readonly navigation = inject(NativeNavigation);
  private readonly location = inject(PlatformLocation) as NativePlatformLocation;

  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly filter = signal<NotificationFilter>('all');
  private readonly notifications = signal<readonly AppNotification[]>([]);

  readonly rows = computed<readonly NotificationRow[]>(() => {
    const current = now();
    const filter = this.filter();
    return this.notifications()
      .filter((notification) => filter === 'all' || notification.category === filter)
      .map((notification) => ({
        id: notification.id,
        when: describeMoment(notification.occurredAt, current),
        unread: !notification.isRead,
        ...textsOf(notification),
      }));
  });

  /** Counts every unread notification, whatever the filter; nothing until they are read. */
  readonly subtitle = computed(() => {
    if (this.status() !== 'ready') return undefined;
    const unread = this.notifications().filter((notification) => !notification.isRead).length;
    return unread === 0 ? 'Todo al día' : `${unread} sin leer`;
  });

  constructor() {
    void this.load();
  }

  chooseFilter(filter: NotificationFilter): void {
    this.filter.set(filter);
  }

  /** Pushes the card a notification is about; a service one leads nowhere. */
  open(id: string): void {
    const content = this.notifications().find((notification) => notification.id === id)?.content;
    if (!content || content.kind === 'service-due') return;
    void this.navigation.push(['/tarjeta', content.cardId]);
  }

  back(): void {
    if (this.location.ɵurlAt(-1) === null) void this.navigation.reset('/inicio');
    else this.navigation.back();
  }

  private async load(): Promise<void> {
    const notifications = await this.service.notifications();
    if (notifications.isOk) this.notifications.set(notifications.data);
    this.status.set(notifications.isOk ? 'ready' : 'error');
  }
}
