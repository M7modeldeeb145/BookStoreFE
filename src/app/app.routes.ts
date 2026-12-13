import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },
  {
    path: '',
    loadComponent: () => import('./layout/store-layout/store-layout.component').then(m => m.StoreLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'BookStore — Discover your next great read',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'books',
        title: 'Browse books · BookStore',
        loadComponent: () => import('./features/catalog/book-list/book-list.component').then(m => m.BookListComponent)
      },
      {
        path: 'books/:id',
        title: 'Book details · BookStore',
        loadComponent: () =>
          import('./features/catalog/book-details/book-details.component').then(m => m.BookDetailsComponent)
      },
      {
        path: 'categories',
        title: 'Categories · BookStore',
        loadComponent: () =>
          import('./features/catalog/category-list/category-list.component').then(m => m.CategoryListComponent)
      },
      {
        path: 'cart',
        title: 'Your cart · BookStore',
        loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: 'checkout',
        title: 'Checkout · Ghonim Mushaf House',
        loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent)
      },
      {
        path: 'order-success/:id',
        title: 'Order placed · Ghonim Mushaf House',
        loadComponent: () =>
          import('./features/checkout/order-success/order-success.component').then(m => m.OrderSuccessComponent)
      },
      {
        path: 'login',
        title: 'Admin Sign In · Ghonim Mushaf House',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: '**',
        title: 'Page not found · BookStore',
        loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
      }
    ]
  }
];
