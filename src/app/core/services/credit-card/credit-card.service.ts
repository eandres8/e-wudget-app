import { Injectable, inject, signal } from '@angular/core';

import { CreditCard, type CardNetwork, type CreditCardTerms } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** What the credit card form collects, as typed. */
export interface CreditCardDraft {
  name: string;
  network: CardNetwork;
  last4: string;
  limit: string;
  used: string;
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

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever shows cards reads again. */
  readonly revision = this.writes.asReadonly();

  cards(): Promise<Result<readonly CreditCard[]>> {
    return this.repository.all();
  }

  async register(draft: CreditCardDraft): Promise<Result<CreditCard>> {
    const terms = termsOf(draft);
    if (!terms.isOk) return terms;
    const card = CreditCard.register(terms.data, this.repository.nextId(), now());
    if (!card.isOk) return card;

    const saved = await this.repository.add(card.data);
    if (!saved.isOk) {
      return Result.fail(new Error('No se pudo guardar la tarjeta. Intenta de nuevo.', { cause: saved.error }));
    }
    this.writes.update((count) => count + 1);
    return Result.ok(card.data);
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
    used: Money.of(digitsOf(draft.used) || 0),
    cutoffDay: integerOf(draft.cutoffDay),
    dueDay: integerOf(draft.dueDay),
  });
}
