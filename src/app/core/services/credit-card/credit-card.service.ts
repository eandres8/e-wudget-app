import { Injectable, inject, signal } from '@angular/core';

import { CardAccount } from '@src/app/core/entities/card-account.ts';
import { CreditCard, type CardNetwork, type CreditCardTerms } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the credit card form collects, as typed. */
export interface CreditCardDraft {
  name: string;
  network: CardNetwork;
  last4: string;
  limit: string;
  manualBalance: string;
  cutoffDay: string;
  dueDay: string;
}

/**
 * Credit cards and what can be done with them. Answers with a `Result`, never throws; a failure
 * carries a message fit to show.
 */
@Injectable()
export class CreditCardService {
  private readonly repository = inject(CreditCardRepository);
  private readonly purchases = inject(CardPurchaseRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever shows cards reads again. */
  readonly revision = this.writes.asReadonly();

  cards(): Promise<Result<readonly CreditCard[]>> {
    return this.repository.all();
  }

  /** The card, or undefined when there is no such card. */
  byId(id: string): Promise<Result<CreditCard | undefined>> {
    return this.repository.byId(id);
  }

  /** Every card with its purchases as of today, which is where its balance comes from. */
  async accounts(): Promise<Result<readonly CardAccount[]>> {
    const cards = await this.repository.all();
    if (!cards.isOk) return cards;
    const purchases = await this.purchases.all();
    if (!purchases.isOk) return purchases;

    const today = now();
    return Result.ok(
      cards.data.map((card) =>
        CardAccount.of(
          card,
          purchases.data.filter((purchase) => purchase.cardId === card.id),
          today,
        ),
      ),
    );
  }

  async register(draft: CreditCardDraft): Promise<Result<CreditCard>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const card = CreditCard.register(terms.data, this.repository.nextId(), now());
    if (!card.isOk) return card;

    return this.written(card.data, await this.repository.add(card.data), 'No se pudo guardar la tarjeta. Intenta de nuevo.');
  }

  async update(id: string, draft: CreditCardDraft): Promise<Result<CreditCard>> {
    const current = await this.existing(id);
    if (!current.isOk) return current;
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const card = current.data.update(terms.data);
    if (!card.isOk) return card;

    return this.written(card.data, await this.repository.update(card.data), 'No se pudo guardar la tarjeta. Intenta de nuevo.');
  }

  /** Deletes the card with its purchases and subscriptions: all or nothing. */
  async remove(id: string): Promise<Result<void>> {
    const current = await this.existing(id);
    if (!current.isOk) return current;

    const removed = await this.repository.remove(id);
    if (!removed.isOk) {
      return Result.fail(new Error('No se pudo eliminar la tarjeta. Intenta de nuevo.', { cause: removed.error }));
    }
    this.writes.update((count) => count + 1);
    return Result.ok(undefined);
  }

  private async existing(id: string): Promise<Result<CreditCard>> {
    const found = await this.repository.byId(id);
    if (!found.isOk) return Result.fail(new Error('No se pudo leer la tarjeta', { cause: found.error }));
    return found.data ? Result.ok(found.data) : Result.fail(new Error('La tarjeta ya no existe'));
  }

  private written(card: CreditCard, saved: Result<void>, message: string): Result<CreditCard> {
    if (!saved.isOk) return Result.fail(new Error(message, { cause: saved.error }));
    this.writes.update((count) => count + 1);
    return Result.ok(card);
  }
}

const digitsOf = (text: string): string => text.replace(/\D/g, '');

/** A whole number typed as such; anything else is NaN, which the entity refuses. */
const integerOf = (text: string): number => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN);

/**
 * Names what is missing; the ranges and formats are the entity's to check. The balance is the one
 * optional datum: left empty, it is $0.
 */
function termsOf(draft: CreditCardDraft): Result<CreditCardTerms> {
  const limit = digitsOf(draft.limit);
  const missing = [
    draft.name.trim() === '' ? 'nombre' : '',
    draft.last4.trim() === '' ? 'últimos 4 dígitos' : '',
    limit === '' ? 'cupo' : '',
    draft.cutoffDay.trim() === '' ? 'día de corte' : '',
    draft.dueDay.trim() === '' ? 'día de pago' : '',
  ].filter(Boolean);
  if (missing.length > 0) return Result.fail(new Error(`Falta completar: ${missing.join(', ')}`));

  return Result.ok({
    name: draft.name,
    network: draft.network,
    last4: draft.last4.trim(),
    limit: Money.of(limit),
    manualBalance: Money.of(digitsOf(draft.manualBalance) || 0),
    cutoffDay: integerOf(draft.cutoffDay),
    dueDay: integerOf(draft.dueDay),
  });
}
