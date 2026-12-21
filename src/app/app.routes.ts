import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Pushed over the tabs, not inside them, so the bottom bar is not drawn. Also what the
  // deep link `ewudgetapp://loan/<id>` resolves to.
  {
    path: 'loan/:id',
    loadComponent: () =>
      import('@src/app/ui/loans/view/loan-detail-page/loan-detail.page.ts').then(
        (m) => m.LoanDetailPage,
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('@src/app/ui/shell/view/main-page/main.page.ts').then((m) => m.MainPage),
    children: [
      {
        path: 'inicio',
        loadComponent: () =>
          import('@src/app/ui/dashboard/view/dashboard-page/dashboard.page.ts').then(
            (m) => m.DashboardPage,
          ),
      },
      {
        path: 'prestamos',
        loadComponent: () =>
          import('@src/app/ui/loans/view/loans-page/loans.page.ts').then((m) => m.LoansPage),
      },
      {
        path: 'tarjetas',
        loadComponent: () =>
          import('@src/app/ui/credit-cards/view/credit-cards-page/credit-cards.page.ts').then(
            (m) => m.CreditCardsPage,
          ),
      },
      {
        path: 'ajustes',
        loadComponent: () =>
          import('@src/app/ui/settings/view/settings-page/settings.page.ts').then(
            (m) => m.SettingsPage,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
    ],
  },
];
