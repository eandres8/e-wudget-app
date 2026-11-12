import { Component, inject } from '@angular/core';
import { BalanceCard } from '../shared/organisms/balance-card.ts';
import { DashboardHeader } from '../shared/organisms/dashboard-header.ts';
import { QuickActions } from '../shared/organisms/quick-actions.ts';
import { RecentMovements } from '../shared/organisms/recent-movements.ts';
import { DashboardTemplate } from '../shared/templates/dashboard-template.ts';
import { DashboardViewModel } from './dashboard.view-model.ts';

/** The app's home screen. Binds the dashboard's view model to its organisms. */
@Component({
  selector: 'app-dashboard-page',
  imports: [BalanceCard, DashboardHeader, DashboardTemplate, QuickActions, RecentMovements],
  providers: [DashboardViewModel],
  host: { style: 'flex: 1' },
  template: `
    <app-dashboard-template>
      <app-dashboard-header [name]="vm.userName()" [hasNotifications]="true" />
      <app-balance-card
        [total]="vm.total()"
        [income]="vm.income()"
        [expense]="vm.expense()"
        [hidden]="vm.balanceHidden()"
        (toggleVisibility)="vm.toggleBalanceVisibility()"
      />
      <app-quick-actions />
      <app-recent-movements [rows]="vm.rows()" />
    </app-dashboard-template>
  `,
})
export class DashboardPage {
  protected readonly vm = inject(DashboardViewModel);
}
