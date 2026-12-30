import { Injectable, inject, signal } from '@angular/core';
import type { CardNetwork, CreditCard } from '@src/app/core/entities/credit-card.ts';
import type { Money } from '@src/app/core/entities/money.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { CreditCardService, type CreditCardDraft } from '@src/app/core/services/credit-card/credit-card.service.ts';

const NEW_EYEBROW = 'Tarjeta de crédito';
const NEW_TITLE = 'Agregar Tarjeta';
const NEW_SUBMIT = 'Guardar Tarjeta';

/**
 * The state and actions of the card sheet, to register a card ("Agregar Tarjeta") or to change one
 * ("Editar Tarjeta"). The form only binds to it. What was typed is kept when saving fails.
 */
@Injectable()
export class CreditCardFormViewModel {
  private readonly cards = inject(CreditCardService);
  private readonly scheduler = inject(NotificationScheduler);

  readonly eyebrow = signal(NEW_EYEBROW);
  readonly title = signal(NEW_TITLE);
  readonly submitLabel = signal(NEW_SUBMIT);
  /** True while changing a card: the balance field is then the manual one. */
  readonly editing = signal(false);
  /** The balance owed in total, with purchases, shown while editing; empty otherwise. */
  readonly usedTotal = signal('');

  readonly visible = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly name = signal('');
  readonly network = signal<CardNetwork>('visa');
  readonly last4 = signal('');
  readonly limit = signal('');
  readonly manualBalance = signal('');
  readonly cutoffDay = signal('');
  readonly dueDay = signal('');

  /** The id of the card being edited; undefined while registering one. */
  private editingId: string | undefined;

  /** Opens the sheet empty, on Visa. */
  open(): void {
    this.reset();
    this.editingId = undefined;
    this.eyebrow.set(NEW_EYEBROW);
    this.title.set(NEW_TITLE);
    this.submitLabel.set(NEW_SUBMIT);
    this.editing.set(false);
    this.usedTotal.set('');
    this.visible.set(true);
  }

  /** Opens the sheet with the card's current values; `used` is its balance with the purchases. */
  edit(card: CreditCard, used: Money): void {
    this.reset();
    this.editingId = card.id;
    this.name.set(card.name);
    this.network.set(card.network);
    this.last4.set(card.last4);
    this.limit.set(String(card.limit.pesos));
    this.manualBalance.set(String(card.manualBalance.pesos));
    this.cutoffDay.set(String(card.cutoffDay));
    this.dueDay.set(String(card.dueDay));
    this.eyebrow.set('Actualizar información');
    this.title.set('Editar Tarjeta');
    this.submitLabel.set('Guardar Cambios');
    this.editing.set(true);
    this.usedTotal.set(used.format());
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
    const editing = this.editingId !== undefined;
    const saved = this.editingId
      ? await this.cards.update(this.editingId, this.draft())
      : await this.cards.register(this.draft());
    this.submitting.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return false;
    }
    this.reset();
    this.visible.set(false);
    // Not awaited: the answer changes nothing of what was saved.
    if (!editing) void this.scheduler.askOnce();
    return true;
  }

  private draft(): CreditCardDraft {
    return {
      name: this.name(),
      network: this.network(),
      last4: this.last4(),
      limit: this.limit(),
      manualBalance: this.manualBalance(),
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
    this.manualBalance.set('');
    this.cutoffDay.set('');
    this.dueDay.set('');
  }
}
