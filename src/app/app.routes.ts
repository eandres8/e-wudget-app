import type { Routes } from '@angular/router';

export const routes: Routes = [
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
