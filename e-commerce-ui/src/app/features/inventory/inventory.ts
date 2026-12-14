
import {
  Component,
  ChangeDetectionStrategy,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { InventoryService } from '../../services/inventory.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InventoryComponent {

  private fb = inject(FormBuilder);

  constructor(public inventoryService: InventoryService) {

    effect(() => {
      this.refreshVersion();
      this.loadInventory();
    });
  }

  searchTerm = signal('');

  lowStockOnly = signal(false);

  refreshVersion = signal(0);

  filteredInventory = computed(() => {

    const inventory = this.inventoryService.inventory();
    const search = this.searchTerm().toLowerCase();
    const lowStock = this.lowStockOnly();

    return inventory.filter(item => {

      const matchesSearch =
        item.productName.toLowerCase().includes(search) ||
        item.categoryName.toLowerCase().includes(search);

      const matchesStock =
        !lowStock || item.isLowStock;

      return matchesSearch && matchesStock;
    });
  });

  lowStockCount = computed(() =>
    this.inventoryService.inventory()
      .filter(item => item.isLowStock).length
  );

  adjustmentForm = this.fb.group({

    productId: [
      null as number | null,
      Validators.required
    ],

    quantityChange: [
      null as number | null,
      [
        Validators.required,
        Validators.pattern(/^-?[1-9]\d*$/)
      ]
    ],

    reason: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(250)
      ]
    ]

  });

  loadInventory(): void {
    this.inventoryService.loadInventory();
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  onLowStockChange(value: boolean): void {
    this.lowStockOnly.set(value);
  }

  refresh(): void {
    this.refreshVersion.update(value => value + 1);
  }

  submitAdjustment(): void {

    if (this.adjustmentForm.invalid) {
      this.adjustmentForm.markAllAsTouched();
      return;
    }

    const formValue = this.adjustmentForm.getRawValue();

    const productId = formValue.productId;
    const quantityChange = formValue.quantityChange;

    if (productId === null || quantityChange === null) {
      return;
    }

    this.inventoryService.adjustStock(
      productId,
      {
        quantityChange,
        reason: formValue.reason!
      }
    ).subscribe({

      next: () => {

        this.adjustmentForm.reset({
          productId: null,
          quantityChange: null,
          reason: ''
        });

        this.refresh();
      },

      error: error => {

        this.inventoryService.error.set(
          error.error?.message ||
          error.error ||
          'Unable to update stock.'
        );

      }

    });
  }
}
