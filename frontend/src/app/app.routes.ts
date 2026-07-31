import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
        data: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'clients',
        loadComponent: () => import('./features/clients/clients-page').then((m) => m.ClientsPage),
        data: { breadcrumb: 'Clientes' },
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users-page').then((m) => m.UsersPage),
        data: { breadcrumb: 'Utilizadores' },
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings-page').then((m) => m.SettingsPage),
        data: { breadcrumb: 'Definições' },
      }
    ],
  },
];
