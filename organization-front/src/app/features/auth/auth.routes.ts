import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    title: 'Entrar · Organization',
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
];
