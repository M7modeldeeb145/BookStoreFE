import { Routes } from '@angular/router';

export const ACCOUNT_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  {
    path: 'orders',
    title: 'My Orders · BookStore',
    loadComponent: () => import('./my-orders/my-orders.component').then(m => m.MyOrdersComponent)
  },
  {
    path: 'orders/:id',
    title: 'Order Details · BookStore',
    loadComponent: () => import('./order-details/order-details.component').then(m => m.OrderDetailsComponent)
  },
  {
    path: 'profile',
    title: 'My Profile · BookStore',
    loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent)
  }
];
