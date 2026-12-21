import { Money } from '@src/app/core/entities/money.ts';
import { dayOfMonth, differenceInCalendarDays, type Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the user decides about a purchase in installments. */
export interface CardPurchaseTerms {
  description: string;
  /** How many monthly installments, a whole number from 1. */
  installments: number;
  total: Money;
}

export interface CardPurchaseProps extends CardPurchaseTerms {
  id: string;
  cardId: string;
  purchasedAt: Moment;
  createdAt: Moment;
}

const fail = (message: string) => Result.fail(new Error(message));

function checkTerms(terms: CardPurchaseTerms): Result<CardPurchaseTerms> {
  const description = terms.description.trim();
  if (!description) return fail('Ingresa el comercio o la descripción de la compra');
  if (!Number.isInteger(terms.installments) || terms.installments < 1) {
    return fail('Las cuotas deben ser un número entero desde 1');
  }
  if (!terms.total.isPositive) return fail('El valor total debe ser mayor que cero');
  return Result.ok({ ...terms, description });
}

/**
 * A purchase paid in installments with a credit card. Immutable. How far along it is is never
 * stored: it follows from the purchase date, the card's cutoff day and today.
 */
export class CardPurchase {
  constructor(private readonly props: CardPurchaseProps) {}

  /** A new purchase, dated `at`. A missing or invalid datum fails. */
  static register(terms: CardPurchaseTerms, id: string, cardId: string, at: Moment): Result<CardPurchase> {
    const checked = checkTerms(terms);
    if (!checked.isOk) return checked;
    return Result.ok(new CardPurchase({ ...checked.data, id, cardId, purchasedAt: at, createdAt: at }));
  }

  /** The same purchase with new terms; its identity, card and dates stay. */
  update(terms: CardPurchaseTerms): Result<CardPurchase> {
    const checked = checkTerms(terms);
    if (!checked.isOk) return checked;
    return Result.ok(new CardPurchase({ ...this.props, ...checked.data }));
  }

  /**
   * Installments already billed: installment `k` is billed on the `k`-th cutoff, the first being
   * the first one on or after the purchase date. A cutoff counts from its own day.
   */
  billedInstallments(cutoffDay: number, today: Moment): number {
    const bought = this.props.purchasedAt;
    const firstThisMonth = dayOfMonth(bought.getFullYear(), bought.getMonth() + 1, cutoffDay);
    const offset = differenceInCalendarDays(firstThisMonth, bought) >= 0 ? 0 : 1;

    let billed = 0;
    for (let k = 0; k < this.props.installments; k++) {
      const index = bought.getFullYear() * 12 + bought.getMonth() + offset + k;
      const cutoff = dayOfMonth(Math.floor(index / 12), (index % 12) + 1, cutoffDay);
      if (differenceInCalendarDays(today, cutoff) < 0) break;
      billed++;
    }
    return billed;
  }

  /** The installment being collected next, never past the total. */
  currentInstallment(cutoffDay: number, today: Moment): number {
    return Math.min(this.props.installments, this.billedInstallments(cutoffDay, today) + 1);
  }

  /** The total over the installments, to the peso. */
  get installmentAmount(): Money {
    return Money.of(Math.round(this.props.total.pesos / this.props.installments));
  }

  /** What is still owed; with every installment billed it is zero, with no rounding remainder. */
  pending(cutoffDay: number, today: Moment): Money {
    const billed = this.billedInstallments(cutoffDay, today);
    if (billed >= this.props.installments) return Money.zero;
    const left = this.props.total.minus(this.installmentAmount.times(billed));
    return left.isPositive ? left : Money.zero;
  }

  isPaid(cutoffDay: number, today: Moment): boolean {
    return this.billedInstallments(cutoffDay, today) >= this.props.installments;
  }

  get id(): string {
    return this.props.id;
  }
  get cardId(): string {
    return this.props.cardId;
  }
  get description(): string {
    return this.props.description;
  }
  get installments(): number {
    return this.props.installments;
  }
  get total(): Money {
    return this.props.total;
  }
  get purchasedAt(): Moment {
    return this.props.purchasedAt;
  }
  get createdAt(): Moment {
    return this.props.createdAt;
  }
}
