import { Injectable, inject, signal } from '@angular/core';
import type { CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { CreditCardService, type CreditCardDraft } from '@src/app/core/services/credit-card/credit-card.service.ts';

/**
 * The state and actions of the "Agregar Tarjeta" sheet. The form only binds to it. What was typed
 * is kept when saving fails.
 */
@Injectable()
export class CreditCardFormViewModel {
  private readonly cards = inject(CreditCardService);

  readonly eyebrow = 'Tarjeta de crédito';
  readonly title = 'Agregar Tarjeta';
  readonly submitLabel = 'Guardar Tarjeta';

  readonly visible = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly name = signal('');
  readonly network = signal<CardNetwork>('visa');
  readonly last4 = signal('');
  readonly limit = signal('');
  readonly used = signal('');
  readonly cutoffDay = signal('');
  readonly dueDay = signal('');

  /** Opens the sheet empty, on Visa. */
  open(): void {
    this.reset();
    this.visible.set(true);
  }

  /** Stays open while a save is running: its outcome belongs to this sheet. */
  close(): void {
    if (!this.submitting()) this.visible.set(false);
  }

  /** Saves the card; true when it was stored and the sheet closed. */
  async submit(): Promise<boolean> {
    if (this.submitting()) return false;
    this.submitting.set(true);
    this.error.set('');
    const saved = await this.cards.register(this.draft());
    this.submitting.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private draft(): CreditCardDraft {
    return {
      name: this.name(),
      network: this.network(),
      last4: this.last4(),
      limit: this.limit(),
      used: this.used(),
      cutoffDay: this.cutoffDay(),
      dueDay: this.dueDay(),
    };
  }

  private reset(): void {
    this.error.set('');
    this.name.set('');
    this.network.set('visa');
    this.last4.set('');
    this.limit.set('');
    this.used.set('');
    this.cutoffDay.set('');
    this.dueDay.set('');
  }
}
