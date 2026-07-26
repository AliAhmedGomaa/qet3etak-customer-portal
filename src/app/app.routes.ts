import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/customer-shell').then((m) => m.CustomerShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'track' },
      {
        path: 'track',
        loadComponent: () =>
          import('./features/track/repair-track').then((m) => m.RepairTrackPage),
      },
      {
        path: 'track/:ticketNumber',
        loadComponent: () =>
          import('./features/track/repair-track').then((m) => m.RepairTrackPage),
      },
      {
        path: 'book',
        loadComponent: () =>
          import('./features/book/repair-book').then((m) => m.RepairBookPage),
      },
    ],
  },
  { path: '**', redirectTo: 'track' },
];
