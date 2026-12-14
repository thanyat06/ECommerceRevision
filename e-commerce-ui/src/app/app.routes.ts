
import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },

  // Public products
  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/product-list/product-list')
        .then(m => m.ProductList)
  },

  // Public categories
  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/category-list/category-list')
        .then(m => m.CategoryList)
  },

  // Login
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then(m => m.Login)
  },

  // Registration
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register')
        .then(m => m.Register)
  },

  // Unauthorized
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/auth/unauthorized/unauthorized')
        .then(m => m.Unauthorized)
  },

  // Customer dashboard
  {
    path: 'customer/dashboard',
    loadComponent: () =>
      import('./features/customer-dashboard/customer-dashboard')
        .then(m => m.CustomerDashboard),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Customer product catalogue
  {
    path: 'catalogue',
    loadComponent: () =>
      import('./features/products/product-catalogue/product-catalogue')
        .then(m => m.ProductCatalogue),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Customer cart
  {
    path: 'cart',
    loadComponent: () =>
      import('./features/cart/cart')
        .then(m => m.CartComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Checkout
  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout')
        .then(m => m.CheckoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Customer order history
  {
    path: 'orders',
    loadComponent: () =>
      import('./features/orders/order-history')
        .then(m => m.OrderHistoryComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Customer order details
  {
    path: 'orders/:orderId',
    loadComponent: () =>
      import('./features/orders/order-detail')
        .then(m => m.OrderDetailComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  // Admin dashboard - actual statistics component
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./features/admin-dashboard/admin-dashboard')
        .then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },

  // Admin inventory
  {
    path: 'admin/inventory',
    loadComponent: () =>
      import('./features/inventory/inventory')
        .then(m => m.InventoryComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },

  // Unknown route
  {
    path: '**',
    redirectTo: 'products'
  }
];
