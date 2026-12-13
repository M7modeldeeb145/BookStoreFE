import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Admin Dashboard · BookStore',
    loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'books',
    title: 'Manage Books · Admin',
    loadComponent: () => import('./books/admin-books.component').then(m => m.AdminBooksComponent)
  },
  {
    path: 'books/new',
    title: 'Add Book · Admin',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'books/:id/edit',
    title: 'Edit Book · Admin',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'categories',
    title: 'Manage Categories · Admin',
    loadComponent: () => import('./categories/admin-categories.component').then(m => m.AdminCategoriesComponent)
  },
  {
    path: 'orders',
    title: 'Manage Orders · Admin',
    loadComponent: () => import('./orders/admin-orders.component').then(m => m.AdminOrdersComponent)
  },
  {
    path: 'orders/:id',
    title: 'Order Details · Admin',
    loadComponent: () => import('./orders/admin-order-details.component').then(m => m.AdminOrderDetailsComponent)
  },
  {
    path: 'customers',
    title: 'Customers · Admin',
    loadComponent: () => import('./customers/admin-customers.component').then(m => m.AdminCustomersComponent)
  }
];
