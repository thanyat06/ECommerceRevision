import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/product-list/product-list')
        .then(m => m.ProductList)
  },

  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/category-list/category-list')
        .then(m => m.CategoryList)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then(m => m.Login)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register')
        .then(m => m.Register)
  },

  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'Admin' },
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard')
            .then(m => m.AdminDashboard)
      }
    ]
  },

  {
    path: 'customer',
    canActivate: [authGuard, roleGuard],
    data: { role: 'Customer' },
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/customer-dashboard/customer-dashboard')
            .then(m => m.CustomerDashboard)
      }
    ]
  },

  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/auth/unauthorized/unauthorized')
        .then(m => m.Unauthorized)
  },

  {
    path: '**',
    redirectTo: 'products'
  }
];