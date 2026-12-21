import { Injectable, inject, signal } from '@angular/core';

import { CardPurchase, type CardPurchaseTerms } from '@src/app/core/entities/card-purchase.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the purchase form collects, as typed. */
export interface CardPurchaseDraft {
  description: string;
  installments: string;
  total: string;
}

const SAVE_FAILED = 'No se pudo guardar la compra. Intenta de nuevo.';

/**
 * The purchases in installments of a card. Answers with a `Result`, never throws; a failure carries
 * a message fit to show. A purchase is always dated today when registered.
 */
@Injectable()
export class CardPurchaseService {
  private readonly repository = inject(CardPurchaseRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever shows purchases reads again. */
  readonly revision = this.writes.asReadonly();

  ofCard(cardId: string): Promise<Result<readonly CardPurchase[]>> {
    return this.repository.ofCard(cardId);
  }

  async add(cardId: string, draft: CardPurchaseDraft): Promise<Result<CardPurchase>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const purchase = CardPurchase.register(terms.data, this.repository.nextId(), cardId, now());
    if (!purchase.isOk) return purchase;

    return this.written(purchase.data, await this.repository.add(purchase.data), SAVE_FAILED);
  }

  async update(purchase: CardPurchase, draft: CardPurchaseDraft): Promise<Result<CardPurchase>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const edited = purchase.update(terms.data);
    if (!edited.isOk) return edited;

    return this.written(edited.data, await this.repository.update(edited.data), SAVE_FAILED);
  }

  async remove(purchase: CardPurchase): Promise<Result<void>> {
    const removed = await this.repository.remove(purchase.id);
    if (!removed.isOk) {
      return Result.fail(new Error('No se pudo eliminar la compra. Intenta de nuevo.', { cause: removed.error }));
    }
    this.writes.update((count) => count + 1);
    return Result.ok(undefined);
  }

  private written(purchase: CardPurchase, saved: Result<void>, message: string): Result<CardPurchase> {
    if (!saved.isOk) return Result.fail(new Error(message, { cause: saved.error }));
    this.writes.update((count) => count + 1);
    return Result.ok(purchase);
  }
}

const digitsOf = (text: string): string => text.replace(/\D/g, '');

/** A whole number typed as such; anything else is NaN, which the entity refuses. */
const integerOf = (text: string): number => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN);

/** Names what is missing; the ranges are the entity's to check. */
function termsOf(draft: CardPurchaseDraft): Result<CardPurchaseTerms> {
  const total = digitsOf(draft.total);
  const missing = [
    draft.description.trim() === '' ? 'comercio o descripción' : '',
    draft.installments.trim() === '' ? 'cuotas' : '',
    total === '' ? 'valor total' : '',
  ].filter(Boolean);
  if (missing.length > 0) return Result.fail(new Error(`Falta completar: ${missing.join(', ')}`));

  return Result.ok({
    description: draft.description,
    installments: integerOf(draft.installments),
    total: Money.of(total),
  });
}
