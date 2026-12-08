import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: $localize`:@@page.status.title:System status – Visit board`,
    loadComponent: () => import('./system/feature/status-page').then((m) => m.StatusPage),
  },
  { path: '**', redirectTo: '' },
];
