import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
        data: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'clients',
        loadComponent: () => import('./features/clients/clients-list').then((m) => m.ClientsList),
        data: { breadcrumb: 'Clientes' },
      },
      {
        path: 'clients/:id',
        loadComponent: () => import('./features/clients/client-view').then((m) => m.ClientView),
        data: { breadcrumb: 'Cliente' },
        children: [
          { path: '', redirectTo: 'details', pathMatch: 'full' },
          {
            path: 'details',
            loadComponent: () =>
              import('./features/clients/tab-details/client-details-tab').then(
                (m) => m.ClientDetailsTab,
              ),
          },
          {
            path: 'recurrents',
            loadComponent: () =>
              import('./features/clients/tab-recurrents/client-recurrents-tab').then(
                (m) => m.ClientRecurrentsTab,
              ),
          },
          {
            path: 'documents',
            loadComponent: () =>
              import('./features/clients/tab-documents/client-documents-tab').then(
                (m) => m.ClientDocumentsTab,
              ),
          },
          {
            path: 'history',
            loadComponent: () =>
              import('./features/clients/tab-history/client-history-tab').then(
                (m) => m.ClientHistoryTab,
              ),
          },
        ],
      },
      {
        path: 'cards',
        loadComponent: () => import('./features/cards/cards-page').then((m) => m.CardsPage),
        data: { breadcrumb: 'Cartões' },
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users-page').then((m) => m.UsersPage),
        data: { breadcrumb: 'Utilizadores' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings-page').then((m) => m.SettingsPage),
        data: { breadcrumb: 'Definições' },
      },
    ],
  },
];
