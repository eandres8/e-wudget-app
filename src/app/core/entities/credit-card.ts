import { Money } from '@src/app/core/entities/money.ts';
import { type Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** The card networks the app knows. */
export type CardNetwork = 'visa' | 'mastercard' | 'amex';

export const CARD_NETWORKS: readonly CardNetwork[] = ['visa', 'mastercard', 'amex'];

const NETWORK_LABELS: Readonly<Record<CardNetwork, string>> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
};

/** The short name a row shows: `Amex` for American Express. */
const NETWORK_SHORT_LABELS: Readonly<Record<CardNetwork, string>> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
};

export const networkLabel = (network: CardNetwork): string => NETWORK_LABELS[network];
export const networkShortLabel = (network: CardNetwork): string => NETWORK_SHORT_LABELS[network];

/** What the user decides about a credit card when registering it. */
export interface CreditCardTerms {
  name: string;
  network: CardNetwork;
  /** The last four digits, as text so `0042` keeps its zeros. */
  last4: string;
  limit: Money;
  /** What is owed today; the user states it, nothing changes it yet. */
  used: Money;
  /** The day of the month the statement closes, 1 to 31. */
  cutoffDay: number;
  /** The day of the month the payment is due, 1 to 31. */
  dueDay: number;
}

export interface CreditCardProps extends CreditCardTerms {
  id: string;
  createdAt: Moment;
}

const fail = (message: string) => Result.fail(new Error(message));

const isDay = (day: number): boolean => Number.isInteger(day) && day >= 1 && day <= 31;
const isNegative = (money: Money): boolean => !money.isPositive && !money.equals(Money.zero);

/** Aggregate root: a credit card in the user's name. Immutable. */
export class CreditCard {
  constructor(private readonly props: CreditCardProps) {}

  /** A new card. A missing or invalid datum fails; nothing is replaced by a default. */
  static register(terms: CreditCardTerms, id: string, at: Moment): Result<CreditCard> {
    const name = terms.name.trim();
    if (!name) return fail('Ingresa el nombre de la tarjeta');
    if (!CARD_NETWORKS.includes(terms.network)) return fail('Elige la franquicia de la tarjeta');
    if (!/^\d{4}$/.test(terms.last4)) return fail('Los últimos dígitos deben ser exactamente 4 números');
    if (!terms.limit.isPositive) return fail('El cupo debe ser mayor que cero');
    if (isNegative(terms.used)) return fail('El saldo no puede ser negativo');
    if (!isDay(terms.cutoffDay)) return fail('El día de corte debe estar entre 1 y 31');
    if (!isDay(terms.dueDay)) return fail('El día de pago debe estar entre 1 y 31');

    return Result.ok(new CreditCard({ ...terms, name, id, createdAt: at }));
  }

  /** What is left of the limit; never below zero, even when the balance passes it. */
  get available(): Money {
    const left = this.props.limit.minus(this.props.used);
    return left.isPositive ? left : Money.zero;
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get network(): CardNetwork {
    return this.props.network;
  }
  get last4(): string {
    return this.props.last4;
  }
  get limit(): Money {
    return this.props.limit;
  }
  get used(): Money {
    return this.props.used;
  }
  get cutoffDay(): number {
    return this.props.cutoffDay;
  }
  get dueDay(): number {
    return this.props.dueDay;
  }
  get createdAt(): Moment {
    return this.props.createdAt;
  }
}
