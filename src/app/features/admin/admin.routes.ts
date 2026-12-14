import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'لوحة التحكم · دار غنيم للمصاحف',
    loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'books',
    title: 'إدارة المصاحف والأجزاء · دار غنيم للمصاحف',
    loadComponent: () => import('./books/admin-books.component').then(m => m.AdminBooksComponent)
  },
  {
    path: 'books/new',
    title: 'إضافة إصدار جديد · دار غنيم للمصاحف',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'books/:id/edit',
    title: 'تعديل إصدار · دار غنيم للمصاحف',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'categories',
    title: 'إدارة الأقسام · دار غنيم للمصاحف',
    loadComponent: () => import('./categories/admin-categories.component').then(m => m.AdminCategoriesComponent)
  },
  {
    path: 'orders',
    title: 'إدارة الطلبات · دار غنيم للمصاحف',
    loadComponent: () => import('./orders/admin-orders.component').then(m => m.AdminOrdersComponent)
  },
  {
    path: 'orders/:id',
    title: 'تفاصيل الطلب · دار غنيم للمصاحف',
    loadComponent: () => import('./orders/admin-order-details.component').then(m => m.AdminOrderDetailsComponent)
  },
  {
    path: 'customers',
    title: 'بيانات العملاء · دار غنيم للمصاحف',
    loadComponent: () => import('./customers/admin-customers.component').then(m => m.AdminCustomersComponent)
  }
];
