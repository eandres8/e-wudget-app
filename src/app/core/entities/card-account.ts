import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { type Moment } from '@src/app/core/utils/calendar.ts';

/** A purchase and how far along it is on a given day. */
export interface PurchaseProgress {
  purchase: CardPurchase;
  billed: number;
  /** The installment being collected next, never past the total. */
  current: number;
  installmentAmount: Money;
  pending: Money;
  paid: boolean;
}

/**
 * Value object: a card with its purchases on a given day. The balance owed is derived here: the
 * card's manual balance plus what its purchases still owe.
 */
export class CardAccount {
  private constructor(
    readonly card: CreditCard,
    readonly purchases: readonly PurchaseProgress[],
    readonly used: Money,
  ) {}

  static of(card: CreditCard, purchases: readonly CardPurchase[], today: Moment): CardAccount {
    const progress = purchases.map(
      (purchase): PurchaseProgress => ({
        purchase,
        billed: purchase.billedInstallments(card.cutoffDay, today),
        current: purchase.currentInstallment(card.cutoffDay, today),
        installmentAmount: purchase.installmentAmount,
        pending: purchase.pending(card.cutoffDay, today),
        paid: purchase.isPaid(card.cutoffDay, today),
      }),
    );
    const used = progress.reduce((total, item) => total.plus(item.pending), card.manualBalance);
    return new CardAccount(card, progress, used);
  }

  /** What is left of the limit; never below zero, even when the balance passes it. */
  get available(): Money {
    const left = this.card.limit.minus(this.used);
    return left.isPositive ? left : Money.zero;
  }
}
