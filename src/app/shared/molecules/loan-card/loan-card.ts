import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { StatusBadge, StatusTone } from '@src/app/shared/atoms/status-badge/status-badge.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/** How far along the payments of a loan are, in the words the card shows. */
export type LoanStatus = 'current' | 'pending' | 'overdue';

/** The word and tone each state is shown with. */
export const LOAN_STATUS: Record<LoanStatus, { label: string; tone: StatusTone }> = {
  current: { label: 'Al día', tone: 'success' },
  pending: { label: 'Pendiente', tone: 'warning' },
  overdue: { label: 'En mora', tone: 'danger' },
};

/**
 * LoanCard - one loan: the bank, an optional label, what is still owed, the monthly installment
 * and a badge with the state of the payments. Figures arrive already formatted.
 *
 * @level Molecule
 * @composition IconBadge, StatusBadge
 * @example <loan-card bank="Davivienda" label="Crédito vehículo" pending="$7.850.000" installment="$340.000" status="current" />
 */
@Component({
  selector: 'loan-card',
  imports: [IconBadge, StatusBadge, Text, View],
  templateUrl: './loan-card.html',
})
export class LoanCard {
  readonly bank = input.required<string>();
  /** A short note that tells this loan from another of the same bank; the line is hidden when empty. */
  readonly label = input('');
  readonly pending = input.required<string>();
  readonly installment = input.required<string>();
  readonly status = input.required<LoanStatus>();

  protected readonly badge = computed(() => LOAN_STATUS[this.status()]);
}
