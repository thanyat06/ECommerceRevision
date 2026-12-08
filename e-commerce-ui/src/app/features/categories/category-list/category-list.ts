import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CategoryService } from '../../../services/category.service';
import { Category } from '../../../models/category';
import { PageTitle } from '../../../shared/page-title/page-title';
import { Highlight } from '../../../shared/highlight';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, PageTitle, Highlight],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryList implements OnInit {

  private categoryService = inject(CategoryService);

  categories: Category[] = [];
  loading = false;
  error = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = '';

    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load categories.';
        this.loading = false;
      }
    });
  }
}