import { Component, computed, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { StatusBadge } from '@src/app/shared/atoms/status-badge/status-badge.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import type { LoanStatus } from '@src/app/core/entities/loan.ts';
import { LOAN_STATUS } from '@src/app/shared/molecules/loan-card/loan-card.ts';

/**
 * LoanDetailCard - the loan opened: the bank, an optional label, the state of the payments, what
 * is still owed, the monthly installment and the "Editar", "Cerrar préstamo" and "Eliminar"
 * actions. With `readOnly` only "Eliminar" is left. Figures arrive already formatted.
 *
 * @level Organism
 * @composition IconBadge, StatusBadge, Button
 * @example <loan-detail-card bank="Bancolombia" pending="$14.200.000" installment="$620.000" status="current" (edit)="editing.open()" (remove)="removing.open()" />
 */
@Component({
  selector: 'loan-detail-card',
  imports: [Button, IconBadge, StatusBadge, Text, View],
  templateUrl: './loan-detail-card.html',
})
export class LoanDetailCard {
  readonly bank = input.required<string>();
  /** A short note under the bank; the line is hidden when empty. */
  readonly label = input('');
  readonly pending = input.required<string>();
  readonly installment = input.required<string>();
  readonly status = input.required<LoanStatus>();

  /** For a closed loan: nothing about it can change. */
  readonly readOnly = input(false);

  readonly edit = output<void>();
  readonly closeLoan = output<void>();
  readonly remove = output<void>();

  protected readonly badge = computed(() => LOAN_STATUS[this.status()]);
}
