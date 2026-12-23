import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'لوحة التحكم · مكتبة الراقي',
    loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'books',
    title: 'إدارة المصاحف والأجزاء · مكتبة الراقي',
    loadComponent: () => import('./books/admin-books.component').then(m => m.AdminBooksComponent)
  },
  {
    path: 'books/new',
    title: 'إضافة إصدار جديد · مكتبة الراقي',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'books/:id/edit',
    title: 'تعديل إصدار · مكتبة الراقي',
    loadComponent: () => import('./books/admin-book-form.component').then(m => m.AdminBookFormComponent)
  },
  {
    path: 'categories',
    title: 'إدارة الأقسام · مكتبة الراقي',
    loadComponent: () => import('./categories/admin-categories.component').then(m => m.AdminCategoriesComponent)
  },
  {
    path: 'orders',
    title: 'إدارة الطلبات · مكتبة الراقي',
    loadComponent: () => import('./orders/admin-orders.component').then(m => m.AdminOrdersComponent)
  },
  {
    path: 'orders/:id',
    title: 'تفاصيل الطلب · مكتبة الراقي',
    loadComponent: () => import('./orders/admin-order-details.component').then(m => m.AdminOrderDetailsComponent)
  },
  {
    path: 'customers',
    title: 'بيانات العملاء · مكتبة الراقي',
    loadComponent: () => import('./customers/admin-customers.component').then(m => m.AdminCustomersComponent)
  }
];
