import { Injectable, inject, signal } from '@angular/core';
import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import {
  CardPurchaseService,
  type CardPurchaseDraft,
} from '@src/app/core/services/card-purchase/card-purchase.service.ts';

const NEW_EYEBROW = 'Compra en cuotas';
const NEW_TITLE = 'Nueva Compra';
const NEW_SUBMIT = 'Guardar Compra';

/**
 * The state and actions of the purchase sheet, to register a purchase ("Nueva Compra") or to
 * change one ("Editar Compra"). The form only binds to it. What was typed is kept when saving
 * fails, and the sheet stays open while a save runs.
 */
@Injectable()
export class CardPurchaseFormViewModel {
  private readonly purchases = inject(CardPurchaseService);

  readonly visible = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly description = signal('');
  readonly installments = signal('');
  readonly total = signal('');

  readonly eyebrow = signal(NEW_EYEBROW);
  readonly title = signal(NEW_TITLE);
  readonly submitLabel = signal(NEW_SUBMIT);

  /** The purchase being edited; undefined while registering one. */
  private editing: CardPurchase | undefined;
  /** The card a new purchase is registered on. */
  private cardId = '';

  /** Opens the sheet empty, to register a purchase on the card. */
  open(cardId: string): void {
    this.reset();
    this.editing = undefined;
    this.cardId = cardId;
    this.eyebrow.set(NEW_EYEBROW);
    this.title.set(NEW_TITLE);
    this.submitLabel.set(NEW_SUBMIT);
    this.visible.set(true);
  }

  /** Opens the sheet with the purchase's current values, to change it. */
  edit(purchase: CardPurchase): void {
    this.reset();
    this.editing = purchase;
    this.cardId = purchase.cardId;
    this.description.set(purchase.description);
    this.installments.set(String(purchase.installments));
    this.total.set(String(purchase.total.pesos));
    this.eyebrow.set('Actualizar información');
    this.title.set('Editar Compra');
    this.submitLabel.set('Guardar Cambios');
    this.visible.set(true);
  }

  /** Stays open while a save is running: its outcome belongs to this sheet. */
  close(): void {
    if (!this.submitting()) this.visible.set(false);
  }

  /** Saves the purchase; true when it was stored and the sheet closed. */
  async submit(): Promise<boolean> {
    if (this.submitting()) return false;
    this.submitting.set(true);
    this.error.set('');
    const saved = this.editing
      ? await this.purchases.update(this.editing, this.draft())
      : await this.purchases.add(this.cardId, this.draft());
    this.submitting.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private draft(): CardPurchaseDraft {
    return { description: this.description(), installments: this.installments(), total: this.total() };
  }

  private reset(): void {
    this.error.set('');
    this.description.set('');
    this.installments.set('');
    this.total.set('');
  }
}
