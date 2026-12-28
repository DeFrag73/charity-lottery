import { Routes } from '@angular/router';

import { Buy } from './pages/buy/buy';
import { Home } from './pages/home/home';
import { Payment } from './pages/payment/payment';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  { path: 'buy', component: Buy },
  { path: 'payment/:id', component: Payment },
  {
    path: 'admin',
    loadChildren: () => import('./pages/admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: '**', redirectTo: '' },
];
