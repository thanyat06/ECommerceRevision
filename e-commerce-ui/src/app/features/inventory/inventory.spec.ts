import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { InventoryComponent } from './inventory';
import { InventoryService } from '../../services/inventory.service';

describe('InventoryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryComponent],
      providers: [
        InventoryService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  it('should create the inventory component', () => {
    const fixture = TestBed.createComponent(InventoryComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should calculate low stock count', () => {
    const fixture = TestBed.createComponent(InventoryComponent);
    const component = fixture.componentInstance;

    const service = TestBed.inject(InventoryService);

    service.inventory.set([
      {
        productId: 1,
        productName: 'Laptop',
        categoryName: 'Electronics',
        price: 50000,
        stockQuantity: 2,
        reorderLevel: 5,
        isLowStock: true
      },
      {
        productId: 2,
        productName: 'Mouse',
        categoryName: 'Accessories',
        price: 500,
        stockQuantity: 20,
        reorderLevel: 5,
        isLowStock: false
      }
    ]);

    expect(component.lowStockCount()).toBe(1);
  });

  it('should filter inventory by product name', () => {
    const fixture = TestBed.createComponent(InventoryComponent);
    const component = fixture.componentInstance;

    const service = TestBed.inject(InventoryService);

    service.inventory.set([
      {
        productId: 1,
        productName: 'Laptop',
        categoryName: 'Electronics',
        price: 50000,
        stockQuantity: 2,
        reorderLevel: 5,
        isLowStock: true
      },
      {
        productId: 2,
        productName: 'Mouse',
        categoryName: 'Accessories',
        price: 500,
        stockQuantity: 20,
        reorderLevel: 5,
        isLowStock: false
      }
    ]);

    component.onSearch('laptop');

    expect(component.filteredInventory().length).toBe(1);
    expect(component.filteredInventory()[0].productName).toBe('Laptop');
  });
});