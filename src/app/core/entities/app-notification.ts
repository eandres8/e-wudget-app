import type { Money } from '@src/app/core/entities/money.ts';
import type { Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

export type NotificationCategory = 'cards' | 'services';

/** A card whose billing cycle closes. */
export interface CardCutoff {
  cardId: string;
  cardName: string;
  last4: string;
  cutoffDate: Moment;
  dueDate: Moment;
  /** What is used of the card; zero when nothing is. */
  balance: Money;
}

/** A utility that is about to be due, with estimated figures. */
export interface ServiceDue {
  serviceId: string;
  serviceName: string;
  /** Material Symbols name that illustrates the service. */
  icon: string;
  dueDate: Moment;
  estimatedAmount: Money;
}

/** A subscription already charged to a card. */
export interface SubscriptionCharge {
  subscriptionId: string;
  subscriptionName: string;
  cardId: string;
  cardName: string;
  last4: string;
  amount: Money;
  chargedAt: Moment;
}

/** What a notification is about: a copy of what was notified, not a live reference. */
export type NotificationContent =
  | ({ kind: 'card-cutoff' } & CardCutoff)
  | ({ kind: 'service-due' } & ServiceDue)
  | ({ kind: 'subscription-charge' } & SubscriptionCharge);

export interface NotificationHeader {
  id: string;
  occurredAt: Moment;
  isRead: boolean;
}

const fail = (message: string) => Result.fail(new Error(message));

const isBlank = (text: string): boolean => text.trim() === '';

/** Aggregate root: something the user is told about. Immutable. */
export class AppNotification {
  private constructor(
    private readonly header: NotificationHeader,
    readonly content: NotificationContent,
  ) {}

  static cardCutoff(header: NotificationHeader, data: CardCutoff): Result<AppNotification> {
    if (isBlank(data.cardName)) return fail('La tarjeta del aviso no tiene nombre');
    if (data.balance.pesos < 0) return fail('El saldo de corte no puede ser negativo');
    return Result.ok(new AppNotification(header, { kind: 'card-cutoff', ...data }));
  }

  static serviceDue(header: NotificationHeader, data: ServiceDue): Result<AppNotification> {
    if (isBlank(data.serviceName)) return fail('El servicio del aviso no tiene nombre');
    if (!data.estimatedAmount.isPositive) return fail('El valor estimado debe ser mayor que cero');
    return Result.ok(new AppNotification(header, { kind: 'service-due', ...data }));
  }

  static subscriptionCharge(header: NotificationHeader, data: SubscriptionCharge): Result<AppNotification> {
    if (isBlank(data.subscriptionName)) return fail('La suscripción del aviso no tiene nombre');
    if (isBlank(data.cardName)) return fail('La tarjeta del aviso no tiene nombre');
    if (!data.amount.isPositive) return fail('El valor cobrado debe ser mayor que cero');
    return Result.ok(new AppNotification(header, { kind: 'subscription-charge', ...data }));
  }

  get id(): string {
    return this.header.id;
  }
  get occurredAt(): Moment {
    return this.header.occurredAt;
  }
  get isRead(): boolean {
    return this.header.isRead;
  }
  get category(): NotificationCategory {
    return this.content.kind === 'service-due' ? 'services' : 'cards';
  }
}
