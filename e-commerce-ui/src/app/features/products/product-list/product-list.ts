import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductService } from '../../../services/product.service';
import { Product } from '../../../models/product';
import { PageTitle } from '../../../shared/page-title/page-title';
import { ShortDescriptionPipe } from '../../../shared/short-description-pipe';
import { Highlight } from '../../../shared/highlight';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    PageTitle,
    ShortDescriptionPipe,
    Highlight
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {

  private productService = inject(ProductService);

  products: Product[] = [];
  loading = false;
  error = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';

    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load products.';
        this.loading = false;
      }
    });
  }
}