
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';

import {
  Product,
  CreateProduct,
  UpdateProduct
} from '../../../models/product';

import { Category } from '../../../models/category';

import { PageTitle } from '../../../shared/page-title/page-title';
import { ShortDescriptionPipe } from '../../../shared/short-description-pipe';
import { Highlight } from '../../../shared/highlight';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    PageTitle,
    ShortDescriptionPipe,
    Highlight
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {

  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);

  authService = inject(AuthService);

  products: Product[] = [];
  categories: Category[] = [];

  loading = false;
  saving = false;

  error = '';
  success = '';

  showForm = false;
  editingProductId: number | null = null;

  cartLoadingId: number | null = null;

  form: CreateProduct & { isActive: boolean } = {
    name: '',
    description: '',
    price: 0,
    stockQuantity: 0,
    categoryId: 0,
    isActive: true
  };

  get isAdmin(): boolean {
    return this.authService.userRole() === 'Admin';
  }

  get isCustomer(): boolean {
    return this.authService.userRole() === 'Customer';
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {

    this.loading = true;
    this.error = '';

    this.productService.getAll().subscribe({
      next: data => {
        this.products = this.isAdmin
          ? data
          : data.filter(p => p.isActive);
        this.loading = false;
      },
      error: error => {
        this.error = error.error?.message || 'Unable to load products.';
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: data => {
        this.categories = data.filter(c => c.isActive);
      },
      error: () => {
        this.error = 'Unable to load categories.';
      }
    });
  }

  openAddForm(): void {

    this.editingProductId = null;

    this.form = {
      name: '',
      description: '',
      price: 0,
      stockQuantity: 0,
      categoryId: 0,
      isActive: true
    };

    this.error = '';
    this.success = '';
    this.showForm = true;
  }

  editProduct(product: Product): void {

    this.editingProductId = product.id;

    this.form = {
      name: product.name,
      description: product.description || '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      categoryId: product.categoryId,
      isActive: product.isActive
    };

    this.error = '';
    this.success = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProductId = null;
  }

  saveProduct(): void {

    this.error = '';
    this.success = '';

    if (
      !this.form.name.trim() ||
      this.form.name.trim().length < 2 ||
      this.form.price <= 0 ||
      this.form.stockQuantity < 0 ||
      !Number.isInteger(this.form.stockQuantity) ||
      this.form.categoryId <= 0
    ) {
      this.error = 'Enter valid product details.';
      return;
    }

    this.saving = true;

    const payload: CreateProduct = {
      name: this.form.name.trim(),
      description: this.form.description?.trim(),
      price: Number(this.form.price),
      stockQuantity: Number(this.form.stockQuantity),
      categoryId: Number(this.form.categoryId)
    };

    if (this.editingProductId !== null) {

      const update: UpdateProduct = {
        ...payload,
        isActive: this.form.isActive
      };

      this.productService.update(
        this.editingProductId,
        update
      ).subscribe({

        next: () => {
          this.saving = false;
          this.success = 'Product updated successfully.';
          this.closeForm();
          this.loadProducts();
        },

        error: error => {
          this.saving = false;
          this.error =
            error.error?.message ||
            error.error ||
            'Unable to update product.';
        }

      });

    } else {

      this.productService.create(payload).subscribe({

        next: () => {
          this.saving = false;
          this.success = 'Product added successfully.';
          this.closeForm();
          this.loadProducts();
        },

        error: error => {
          this.saving = false;
          this.error =
            error.error?.message ||
            error.error ||
            'Unable to add product.';
        }

      });

    }
  }

  deleteProduct(product: Product): void {

    if (!confirm(`Delete "${product.name}"?`)) {
      return;
    }

    this.error = '';
    this.success = '';

    this.productService.delete(product.id).subscribe({

      next: () => {
        this.success = 'Product deleted successfully.';
        this.loadProducts();
      },

      error: error => {
        this.error =
          error.error?.message ||
          error.error ||
          'Unable to delete product.';
      }

    });
  }

  addToCart(product: Product): void {

    if (product.stockQuantity <= 0) {
      this.error = 'This product is out of stock.';
      return;
    }

    this.cartLoadingId = product.id;
    this.error = '';
    this.success = '';

    this.cartService.addItem({
      productId: product.id,
      quantity: 1
    }).subscribe({

      next: () => {
        this.cartLoadingId = null;
        this.success = `${product.name} added to cart.`;
      },

      error: error => {
        this.cartLoadingId = null;
        this.error =
          error.error?.message ||
          error.error ||
          'Unable to add product to cart.';
      }

    });
  }
}
