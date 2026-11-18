import { Component, inject } from '@angular/core';
import { BalanceCard } from '@src/app/shared/organisms/balance-card/balance-card.ts';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { DashboardHeader } from '@src/app/shared/organisms/dashboard-header/dashboard-header.ts';
import { MovementForm } from '@src/app/shared/organisms/movement-form/movement-form.ts';
import { QuickActions } from '@src/app/shared/organisms/quick-actions/quick-actions.ts';
import { RecentMovements } from '@src/app/shared/organisms/recent-movements/recent-movements.ts';
import { DashboardTemplate } from '@src/app/shared/templates/dashboard-template/dashboard-template.ts';
import { DashboardViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard.view-model.ts';
import { RegisterMovementViewModel } from '@src/app/ui/dashboard/viewmodel/register-movement.view-model.ts';

/** The app's home screen. Binds the dashboard's view model to its organisms. */
@Component({
  selector: 'dashboard-page',
  imports: [
    BalanceCard,
    BottomSheet,
    DashboardHeader,
    DashboardTemplate,
    MovementForm,
    QuickActions,
    RecentMovements,
  ],
  providers: [RegisterMovementViewModel, DashboardViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  protected readonly vm = inject(DashboardViewModel);
  protected readonly form = this.vm.registration;
}
