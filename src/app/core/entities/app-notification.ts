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

/** The installments a card billed on one cutoff, to be paid on its due date. */
export interface CardPayment {
  cardId: string;
  cardName: string;
  last4: string;
  dueDate: Moment;
  /** The sum of the installments billed. */
  amount: Money;
  /** How many purchases the sum comes from. */
  purchases: number;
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

/** A charge a subscription is expected to make to a card. The app cannot confirm it. */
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
  | ({ kind: 'card-payment' } & CardPayment)
  | ({ kind: 'service-due' } & ServiceDue)
  | ({ kind: 'subscription-charge' } & SubscriptionCharge);

export interface NotificationHeader {
  id: string;
  occurredAt: Moment;
  isRead: boolean;
}

const fail = (message: string) => Result.fail(new Error(message));

const isBlank = (text: string): boolean => text.trim() === '';

/** The day the fact happens. */
export function eventOf(content: NotificationContent): Moment {
  switch (content.kind) {
    case 'card-cutoff':
      return content.cutoffDate;
    case 'card-payment':
    case 'service-due':
      return content.dueDate;
    case 'subscription-charge':
      return content.chargedAt;
  }
}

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

  static cardPayment(header: NotificationHeader, data: CardPayment): Result<AppNotification> {
    if (isBlank(data.cardName)) return fail('La tarjeta del aviso no tiene nombre');
    if (!data.amount.isPositive) return fail('El total de las cuotas debe ser mayor que cero');
    if (!Number.isInteger(data.purchases) || data.purchases < 1) {
      return fail('Las cuotas deben venir de al menos una compra');
    }
    return Result.ok(new AppNotification(header, { kind: 'card-payment', ...data }));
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

  /** Builds a notification of any kind, checked by the rules of its own. */
  static of(header: NotificationHeader, content: NotificationContent): Result<AppNotification> {
    switch (content.kind) {
      case 'card-cutoff':
        return AppNotification.cardCutoff(header, content);
      case 'card-payment':
        return AppNotification.cardPayment(header, content);
      case 'service-due':
        return AppNotification.serviceDue(header, content);
      case 'subscription-charge':
        return AppNotification.subscriptionCharge(header, content);
    }
  }

  /** The same notification, read. */
  read(): AppNotification {
    return new AppNotification({ ...this.header, isRead: true }, this.content);
  }

  get id(): string {
    return this.header.id;
  }
  get occurredAt(): Moment {
    return this.header.occurredAt;
  }
  /** The day the fact it tells about happens: the cutoff, the due date or the charge. */
  get eventOn(): Moment {
    return eventOf(this.content);
  }
  get isRead(): boolean {
    return this.header.isRead;
  }
  get category(): NotificationCategory {
    return this.content.kind === 'service-due' ? 'services' : 'cards';
  }
}
