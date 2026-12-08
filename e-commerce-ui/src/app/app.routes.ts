import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/category-list/category-list')
        .then(m => m.CategoryList)
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/product-list/product-list')
        .then(m => m.ProductList)
  },
  {
    path: '**',
    redirectTo: 'products'
  }
];