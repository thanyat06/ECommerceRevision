import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, startWith, switchMap, catchError, of } from 'rxjs';

import { ProductSearchService } from '../../../services/product-search.service';
import { CartService } from '../../../services/cart.service';
import { ProductSearch } from '../../../models/product-search';

@Component({
  selector: 'app-product-catalogue',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-catalogue.html',
  styleUrl: './product-catalogue.css'
})
export class ProductCatalogue {
  private productSearchService = inject(ProductSearchService);
  private cartService = inject(CartService);

  private searchSubject = new Subject<void>();

  filters: ProductSearch = {
    sortBy: 'name',
    sortOrder: 'asc',
    pageNumber: 1,
    pageSize: 8
  };

  message = '';

  products$ = this.searchSubject.pipe(
    startWith(undefined),
    debounceTime(250),
    switchMap(() =>
      this.productSearchService.searchProducts(this.filters).pipe(
        catchError(() => {
          this.message = 'Unable to load products.';
          return of({
            products: [],
            pageNumber: this.filters.pageNumber,
            pageSize: this.filters.pageSize,
            totalCount: 0,
            totalPages: 0
          });
        })
      )
    )
  );

  search(): void {
    this.filters.pageNumber = 1;
    this.searchSubject.next();
  }

  changePage(page: number): void {
    if (page < 1) return;

    this.filters.pageNumber = page;
    this.searchSubject.next();
  }

  addToCart(productId: number): void {
    this.cartService.addItem({ productId, quantity: 1 })
      .subscribe({
        next: () => this.message = 'Product added to cart.',
        error: error =>
          this.message = error.error || 'Unable to add product.'
      });
  }
}