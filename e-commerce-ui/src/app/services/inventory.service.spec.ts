import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { InventoryService } from './inventory.service';
import { environment } from '../../environments/environment';

describe('InventoryService', () => {
  let service: InventoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        InventoryService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(InventoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load inventory', () => {
    const mockInventory = [
      {
        productId: 1,
        productName: 'Laptop',
        categoryName: 'Electronics',
        price: 50000,
        stockQuantity: 3,
        reorderLevel: 5,
        isLowStock: true
      }
    ];

    service.loadInventory();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/inventory`
    );

    expect(request.request.method).toBe('GET');

    request.flush(mockInventory);

    expect(service.inventory()).toEqual(mockInventory);
    expect(service.loading()).toBe(false);
  });

  it('should update stock', () => {
    service.adjustStock(1, {
      quantityChange: 10,
      reason: 'New stock'
    }).subscribe(response => {
      expect(response.message).toBe('Stock updated successfully.');
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/inventory/1/adjust`
    );

    expect(request.request.method).toBe('PUT');

    expect(request.request.body).toEqual({
      quantityChange: 10,
      reason: 'New stock'
    });

    request.flush({
      message: 'Stock updated successfully.'
    });

    expect(service.adjusting()).toBe(false);
  });
});