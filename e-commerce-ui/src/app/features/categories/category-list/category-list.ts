
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CategoryService } from '../../../services/category.service';
import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';

import {
  Category,
  CreateCategory,
  UpdateCategory
} from '../../../models/category';

import { Product } from '../../../models/product';

import { PageTitle } from '../../../shared/page-title/page-title';
import { Highlight } from '../../../shared/highlight';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageTitle,
    Highlight
  ],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryList implements OnInit {

  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);
  private cartService = inject(CartService);

  authService = inject(AuthService);

  categories: Category[] = [];
  products: Product[] = [];

  selectedCategoryId: number | null = null;

  loading = false;
  productsLoading = false;
  saving = false;

  error = '';
  success = '';

  showForm = false;
  editingCategoryId: number | null = null;

  cartLoadingId: number | null = null;

  form: CreateCategory & { isActive: boolean } = {
    name: '',
    description: '',
    isActive: true
  };

  get isAdmin(): boolean {
    return this.authService.userRole() === 'Admin';
  }

  get isCustomer(): boolean {
    return this.authService.userRole() === 'Customer';
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {

    this.loading = true;
    this.error = '';

    this.categoryService.getAll().subscribe({

      next: data => {
        this.categories = data;
        this.loading = false;
      },

      error: error => {
        this.error =
          error.error?.message ||
          'Unable to load categories.';
        this.loading = false;
      }

    });
  }

  selectCategory(category: Category): void {

    this.selectedCategoryId = category.id;
    this.products = [];
    this.productsLoading = true;
    this.error = '';
    this.success = '';

    this.productService.getByCategoryId(category.id).subscribe({

      next: data => {
        this.products = data;
        this.productsLoading = false;
      },

      error: error => {
        this.error =
          error.error?.message ||
          'Unable to load category products.';
        this.productsLoading = false;
      }

    });
  }

  openAddForm(): void {

    this.editingCategoryId = null;

    this.form = {
      name: '',
      description: '',
      isActive: true
    };

    this.error = '';
    this.success = '';
    this.showForm = true;
  }

  editCategory(category: Category): void {

    this.editingCategoryId = category.id;

    this.form = {
      name: category.name,
      description: category.description || '',
      isActive: category.isActive
    };

    this.error = '';
    this.success = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingCategoryId = null;
  }

  saveCategory(): void {

    this.error = '';
    this.success = '';

    if (
      !this.form.name.trim() ||
      this.form.name.trim().length < 2
    ) {
      this.error = 'Enter a valid category name.';
      return;
    }

    this.saving = true;

    const payload: CreateCategory = {
      name: this.form.name.trim(),
      description: this.form.description?.trim()
    };

    if (this.editingCategoryId !== null) {

      const update: UpdateCategory = {
        ...payload,
        isActive: this.form.isActive
      };

      this.categoryService.update(
        this.editingCategoryId,
        update
      ).subscribe({

        next: () => {
          this.saving = false;
          this.success = 'Category updated successfully.';
          this.closeForm();
          this.loadCategories();
        },

        error: error => {
          this.saving = false;
          this.error =
            error.error?.message ||
            error.error ||
            'Unable to update category.';
        }

      });

    } else {

      this.categoryService.create(payload).subscribe({

        next: () => {
          this.saving = false;
          this.success = 'Category added successfully.';
          this.closeForm();
          this.loadCategories();
        },

        error: error => {
          this.saving = false;
          this.error =
            error.error?.message ||
            error.error ||
            'Unable to add category.';
        }

      });

    }
  }

  deleteCategory(category: Category): void {

    if (!confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    this.error = '';
    this.success = '';

    this.categoryService.delete(category.id).subscribe({

      next: () => {

        if (this.selectedCategoryId === category.id) {
          this.selectedCategoryId = null;
          this.products = [];
        }

        this.success = 'Category deleted successfully.';
        this.loadCategories();
      },

      error: error => {
        this.error =
          error.error?.message ||
          error.error ||
          'Unable to delete category. It may contain products.';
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
