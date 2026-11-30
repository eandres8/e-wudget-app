import { Injectable, signal } from '@angular/core';
import type { MockLoan } from '@src/app/ui/loans/viewmodel/loans.mock.ts';

/** True when the text holds at least one digit that is not zero: "0" and "" count as nothing. */
const hasAmount = (text: string): boolean => /[1-9]/.test(text.replace(/\D/g, ''));

const NEW_EYEBROW = 'Crédito a mi nombre';
const NEW_TITLE = 'Nuevo Préstamo';
const NEW_SUBMIT = 'Guardar Préstamo';

/**
 * The state and actions of the loan sheet, to register a loan ("Nuevo Préstamo") or to change one
 * ("Editar Préstamo"). The form only binds to it.
 * While loans are not stored yet, a valid submit closes the sheet and drops what was typed.
 */
@Injectable()
export class LoanFormViewModel {
  readonly visible = signal(false);
  readonly error = signal('');

  readonly bank = signal('');
  readonly label = signal('');
  readonly pending = signal('');
  readonly installment = signal('');

  readonly eyebrow = signal(NEW_EYEBROW);
  readonly title = signal(NEW_TITLE);
  /** The main action's text. */
  readonly submitLabel = signal(NEW_SUBMIT);

  /** Opens the sheet empty, to register a loan. */
  open(): void {
    this.reset();
    this.eyebrow.set(NEW_EYEBROW);
    this.title.set(NEW_TITLE);
    this.submitLabel.set(NEW_SUBMIT);
    this.visible.set(true);
  }

  /** Opens the sheet with the loan's current values, to change it. */
  edit(loan: Pick<MockLoan, 'bank' | 'label' | 'pending' | 'installment'>): void {
    this.reset();
    this.bank.set(loan.bank);
    this.label.set(loan.label);
    this.pending.set(String(loan.pending.pesos));
    this.installment.set(String(loan.installment.pesos));
    this.eyebrow.set('Actualizar información');
    this.title.set('Editar Préstamo');
    this.submitLabel.set('Guardar Cambios');
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  /** Checks the required fields; true when they are all there and the sheet closed. */
  submit(): boolean {
    const missing = [
      this.bank().trim() === '' ? 'banco' : '',
      hasAmount(this.pending()) ? '' : 'valor pendiente',
      hasAmount(this.installment()) ? '' : 'cuota mensual',
    ].filter(Boolean);

    if (missing.length > 0) {
      this.error.set(`Falta completar: ${missing.join(', ')}`);
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private reset(): void {
    this.error.set('');
    this.bank.set('');
    this.label.set('');
    this.pending.set('');
    this.installment.set('');
  }
}
