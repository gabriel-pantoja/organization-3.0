import { Routes } from '@angular/router';

const billForm = () => import('./modules/bill-form/bill-form.module').then((m) => m.BillFormModule);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadChildren: () => import('./modules/login/login.module').then((m) => m.LoginModule),
  },
  {
    path: 'register',
    loadChildren: () => import('./modules/register/register.module').then((m) => m.RegisterModule),
  },
  {
    path: 'new-password',
    loadChildren: () =>
      import('./modules/new-password/new-password.module').then((m) => m.NewPasswordModule),
  },
  // Telas com sessão: dividem o menu. A proteção fica no guard de cada módulo.
  {
    path: '',
    loadComponent: () => import('./shared/components/app-shell/app-shell').then((m) => m.AppShell),
    children: [
      {
        path: 'home',
        loadChildren: () => import('./modules/home/home.module').then((m) => m.HomeModule),
      },
      { path: 'bills/new', loadChildren: billForm },
      { path: 'bills/:id/edit', loadChildren: billForm },
      {
        path: 'bills',
        loadChildren: () => import('./modules/bills/bills.module').then((m) => m.BillsModule),
      },
      {
        path: 'categories',
        loadChildren: () =>
          import('./modules/categories/categories.module').then((m) => m.CategoriesModule),
      },
      {
        path: 'profile',
        loadChildren: () => import('./modules/profile/profile.module').then((m) => m.ProfileModule),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
