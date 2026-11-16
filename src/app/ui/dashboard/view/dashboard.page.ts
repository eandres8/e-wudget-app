import { Component, inject } from '@angular/core';
import { BalanceCard } from '@src/app/shared/organisms/balance-card.ts';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet.ts';
import { DashboardHeader } from '@src/app/shared/organisms/dashboard-header.ts';
import { MovementForm } from '@src/app/shared/organisms/movement-form.ts';
import { QuickActions } from '@src/app/shared/organisms/quick-actions.ts';
import { RecentMovements } from '@src/app/shared/organisms/recent-movements.ts';
import { DashboardTemplate } from '@src/app/shared/templates/dashboard-template.ts';
import { DashboardViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard.view-model.ts';
import { RegisterMovementViewModel } from '@src/app/ui/dashboard/viewmodel/register-movement.view-model.ts';

/** The app's home screen. Binds the dashboard's view model to its organisms. */
@Component({
  selector: 'app-dashboard-page',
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
      <app-quick-actions (register)="form.open()" />
      <app-recent-movements [rows]="vm.rows()" />
    </app-dashboard-template>

    <app-bottom-sheet [title]="form.title()" [visible]="form.visible()" (closed)="form.close()">
      <app-movement-form
        [kinds]="form.kindOptions"
        [categories]="form.categoryOptions()"
        [places]="form.placeOptions()"
        [submitting]="form.submitting()"
        [error]="form.error()"
        [(kind)]="form.kindValue"
        [(categoryId)]="form.categoryId"
        [(placeId)]="form.placeId"
        [(concept)]="form.concept"
        [(amount)]="form.amount"
        [(detail)]="form.detail"
        (submitted)="vm.registerMovement()"
        (cancelled)="form.close()"
      />
    </app-bottom-sheet>
  `,
})
export class DashboardPage {
  protected readonly vm = inject(DashboardViewModel);
  protected readonly form = this.vm.registration;
}
