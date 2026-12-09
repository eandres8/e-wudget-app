import { Injectable, inject, signal } from '@angular/core';
import type { Loan } from '@src/app/core/entities/loan.ts';
import { LoanService, type LoanDraft } from '@src/app/core/services/loan/loan.service.ts';

const NEW_EYEBROW = 'Crédito a mi nombre';
const NEW_TITLE = 'Nuevo Préstamo';
const NEW_SUBMIT = 'Guardar Préstamo';

/**
 * The state and actions of the loan sheet, to register a loan ("Nuevo Préstamo") or to change one
 * ("Editar Préstamo"). The form only binds to it. What was typed is kept when saving fails.
 */
@Injectable()
export class LoanFormViewModel {
  private readonly loans = inject(LoanService);

  readonly visible = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly bank = signal('');
  readonly label = signal('');
  readonly principal = signal('');
  readonly term = signal('');
  readonly pending = signal('');
  readonly installment = signal('');
  readonly dueDay = signal('');
  readonly nextInstallment = signal('');

  readonly eyebrow = signal(NEW_EYEBROW);
  readonly title = signal(NEW_TITLE);
  /** The main action's text. */
  readonly submitLabel = signal(NEW_SUBMIT);

  /** The id of the loan being edited; undefined while registering one. */
  private editing: string | undefined;

  /** Opens the sheet empty, to register a loan. */
  open(): void {
    this.reset();
    this.editing = undefined;
    this.eyebrow.set(NEW_EYEBROW);
    this.title.set(NEW_TITLE);
    this.submitLabel.set(NEW_SUBMIT);
    this.visible.set(true);
  }

  /** Opens the sheet with the loan's current values, to change it. */
  edit(loan: Loan): void {
    this.reset();
    this.editing = loan.id;
    this.bank.set(loan.bank);
    this.label.set(loan.label);
    this.principal.set(loan.origin ? String(loan.origin.principal.pesos) : '');
    this.term.set(loan.origin ? String(loan.origin.term) : '');
    this.pending.set(String(loan.pending.pesos));
    this.installment.set(String(loan.installment.pesos));
    this.dueDay.set(String(loan.dueDay));
    this.nextInstallment.set(String(loan.nextInstallment));
    this.eyebrow.set('Actualizar información');
    this.title.set('Editar Préstamo');
    this.submitLabel.set('Guardar Cambios');
    this.visible.set(true);
  }

  /** Stays open while a save is running: its outcome belongs to this sheet. */
  close(): void {
    if (!this.submitting()) this.visible.set(false);
  }

  /** Saves the loan; true when it was stored and the sheet closed. */
  async submit(): Promise<boolean> {
    if (this.submitting()) return false;
    this.submitting.set(true);
    this.error.set('');
    const saved = this.editing
      ? await this.loans.edit(this.editing, this.draft())
      : await this.loans.register(this.draft());
    this.submitting.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private draft(): LoanDraft {
    return {
      bank: this.bank(),
      label: this.label(),
      principal: this.principal(),
      term: this.term(),
      pending: this.pending(),
      installment: this.installment(),
      dueDay: this.dueDay(),
      nextInstallment: this.nextInstallment(),
    };
  }

  private reset(): void {
    this.error.set('');
    this.bank.set('');
    this.label.set('');
    this.principal.set('');
    this.term.set('');
    this.pending.set('');
    this.installment.set('');
    this.dueDay.set('');
    this.nextInstallment.set('');
  }
}
