import { Routes } from '@angular/router';

import { adminGuard } from '../../guards/admin';
import { Admin } from './admin';
import { AdminDraw } from './admin-draw/admin-draw';
import { AdminLogin } from './admin-login/admin-login';
import { AdminOrders } from './admin-orders/admin-orders';

export const adminRoutes: Routes = [
  { path: 'login', component: AdminLogin },
  {
    path: '',
    component: Admin,
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', component: AdminOrders },
      { path: 'draw', component: AdminDraw },
    ],
  },
];
