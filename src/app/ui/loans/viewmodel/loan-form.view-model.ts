import { Injectable, signal } from '@angular/core';

/** True when the text holds at least one digit that is not zero: "0" and "" count as nothing. */
const hasAmount = (text: string): boolean => /[1-9]/.test(text.replace(/\D/g, ''));

/**
 * The state and actions of the "Nuevo Préstamo" sheet. The form only binds to it.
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

  readonly eyebrow = 'Crédito a mi nombre';
  readonly title = 'Nuevo Préstamo';

  open(): void {
    this.reset();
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
