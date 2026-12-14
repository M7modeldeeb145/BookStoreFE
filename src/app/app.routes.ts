import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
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
        title: 'دار غنيم للمصاحف — المصاحف الشريفة وأجزاء القرآن الكريم',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'books',
        title: 'المصاحف والأجزاء · دار غنيم للمصاحف',
        loadComponent: () => import('./features/catalog/book-list/book-list.component').then(m => m.BookListComponent)
      },
      {
        path: 'books/:id',
        title: 'تفاصيل الإصدار · دار غنيم للمصاحف',
        loadComponent: () =>
          import('./features/catalog/book-details/book-details.component').then(m => m.BookDetailsComponent)
      },
      {
        path: 'categories',
        title: 'الأقسام · دار غنيم للمصاحف',
        loadComponent: () =>
          import('./features/catalog/category-list/category-list.component').then(m => m.CategoryListComponent)
      },
      {
        path: 'cart',
        title: 'سلة التسوق · دار غنيم للمصاحف',
        loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: 'checkout',
        title: 'إتمام الطلب · دار غنيم للمصاحف',
        loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent)
      },
      {
        path: 'order-success/:id',
        title: 'تم استلام طلبك · دار غنيم للمصاحف',
        loadComponent: () =>
          import('./features/checkout/order-success/order-success.component').then(m => m.OrderSuccessComponent)
      },
      {
        path: 'login',
        title: 'تسجيل دخول الإدارة · دار غنيم للمصاحف',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: '**',
        title: 'الصفحة غير موجودة · دار غنيم للمصاحف',
        loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
      }
    ]
  }
];
