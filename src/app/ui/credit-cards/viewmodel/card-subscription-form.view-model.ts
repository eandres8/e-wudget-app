import { Injectable, inject, signal } from '@angular/core';
import type { CardSubscription, SubscriptionFrequency } from '@src/app/core/entities/card-subscription.ts';
import {
  CardSubscriptionService,
  type CardSubscriptionDraft,
} from '@src/app/core/services/card-subscription/card-subscription.service.ts';

const NEW_EYEBROW = 'Cobro recurrente';
const NEW_TITLE = 'Nueva Suscripción';
const NEW_SUBMIT = 'Guardar Suscripción';

/**
 * The state and actions of the subscription sheet, to register one ("Nueva Suscripción") or to
 * change one ("Editar Suscripción"). The form only binds to it and shows the month only while the
 * frequency is yearly. What was typed is kept when saving fails.
 */
@Injectable()
export class CardSubscriptionFormViewModel {
  private readonly subscriptions = inject(CardSubscriptionService);

  readonly visible = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly name = signal('');
  readonly frequency = signal<SubscriptionFrequency>('monthly');
  readonly amount = signal('');
  readonly chargeDay = signal('');
  readonly chargeMonth = signal('');

  readonly eyebrow = signal(NEW_EYEBROW);
  readonly title = signal(NEW_TITLE);
  readonly submitLabel = signal(NEW_SUBMIT);

  /** The subscription being edited; undefined while registering one. */
  private editing: CardSubscription | undefined;
  /** The card a new subscription is registered on. */
  private cardId = '';

  /** Opens the sheet empty, monthly, to register a subscription on the card. */
  open(cardId: string): void {
    this.reset();
    this.editing = undefined;
    this.cardId = cardId;
    this.eyebrow.set(NEW_EYEBROW);
    this.title.set(NEW_TITLE);
    this.submitLabel.set(NEW_SUBMIT);
    this.visible.set(true);
  }

  /** Opens the sheet with the subscription's current values, to change it. */
  edit(subscription: CardSubscription): void {
    this.reset();
    this.editing = subscription;
    this.cardId = subscription.cardId;
    this.name.set(subscription.name);
    this.frequency.set(subscription.frequency);
    this.amount.set(String(subscription.amount.pesos));
    this.chargeDay.set(String(subscription.chargeDay));
    this.chargeMonth.set(subscription.chargeMonth === undefined ? '' : String(subscription.chargeMonth));
    this.eyebrow.set('Actualizar información');
    this.title.set('Editar Suscripción');
    this.submitLabel.set('Guardar Cambios');
    this.visible.set(true);
  }

  /** Stays open while a save is running: its outcome belongs to this sheet. */
  close(): void {
    if (!this.submitting()) this.visible.set(false);
  }

  /** Saves the subscription; true when it was stored and the sheet closed. */
  async submit(): Promise<boolean> {
    if (this.submitting()) return false;
    this.submitting.set(true);
    this.error.set('');
    const saved = this.editing
      ? await this.subscriptions.update(this.editing, this.draft())
      : await this.subscriptions.add(this.cardId, this.draft());
    this.submitting.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private draft(): CardSubscriptionDraft {
    return {
      name: this.name(),
      frequency: this.frequency(),
      amount: this.amount(),
      chargeDay: this.chargeDay(),
      chargeMonth: this.chargeMonth(),
    };
  }

  private reset(): void {
    this.error.set('');
    this.name.set('');
    this.frequency.set('monthly');
    this.amount.set('');
    this.chargeDay.set('');
    this.chargeMonth.set('');
  }
}
