import { Routes } from '@angular/router';

export const ACCOUNT_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  {
    path: 'orders',
    title: 'My Orders · مكتبة الراقي',
    loadComponent: () => import('./my-orders/my-orders.component').then(m => m.MyOrdersComponent)
  },
  {
    path: 'orders/:id',
    title: 'Order Details · مكتبة الراقي',
    loadComponent: () => import('./order-details/order-details.component').then(m => m.OrderDetailsComponent)
  },
  {
    path: 'profile',
    title: 'My Profile · مكتبة الراقي',
    loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent)
  }
];
