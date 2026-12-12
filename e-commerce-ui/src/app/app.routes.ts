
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

  // Day 4 - Product Catalogue
  {
    path: 'catalogue',
    loadComponent: () =>
      import('./features/products/product-catalogue/product-catalogue')
        .then(m => m.ProductCatalogue),
    canActivate: [authGuard]
  },

  // Day 4 - Customer Cart
  {
    path: 'cart',
    loadComponent: () =>
      import('./features/cart/cart')
        .then(m => m.CartComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  {
  path: 'checkout',
  loadComponent: () =>
    import('./features/checkout/checkout')
      .then(m => m.CheckoutComponent),
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Customer'] }
  },
  {
    path: 'orders',
    loadComponent: () =>
      import('./features/orders/order-history')
        .then(m => m.OrderHistoryComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },
  {
    path: 'orders/:orderId',
    loadComponent: () =>
      import('./features/orders/order-detail')
        .then(m => m.OrderDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./features/admin-dashboard/admin-dashboard')
        .then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  
  {
    path: 'admin/inventory',
    loadComponent: () =>
      import('./features/inventory/inventory')
        .then(m => m.InventoryComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  
  {
    path: '**',
    redirectTo: 'products'
  }
];
