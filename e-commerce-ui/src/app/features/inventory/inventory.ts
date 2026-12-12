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
  imports: [CommonModule, ReactiveFormsModule],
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
    productId: [0, Validators.required],
    quantityChange: [0, [Validators.required, Validators.min(1)]],
    reason: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(250)
    ]]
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

    this.inventoryService.adjustStock(
      formValue.productId!,
      {
        quantityChange: formValue.quantityChange!,
        reason: formValue.reason!
      }
    ).subscribe({
      next: () => {
        this.adjustmentForm.reset({
          productId: 0,
          quantityChange: 0,
          reason: ''
        });

        this.refresh();
      }
    });
  }
}