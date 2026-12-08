import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { ProductService } from './product.service';
import { environment } from '../../environments/environment';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('ProductService', () => {

  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retrieve products', () => {
    const mockProducts = [
      {
        id: 1,
        name: 'Laptop',
        description: 'Laptop computer',
        price: 50000,
        stockQuantity: 10,
        categoryId: 1,
        categoryName: 'Electronics',
        isActive: true,
        createdAt: '2026-12-07T00:00:00Z'
      }
    ];

    service.getAll().subscribe(result => {
      expect(result).toEqual(mockProducts);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/products`
    );

    expect(request.request.method).toBe('GET');

    request.flush(mockProducts);
  });

  it('should retrieve products by category', () => {
    service.getByCategoryId(1).subscribe(result => {
      expect(result.length).toBe(1);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/products/category/1`
    );

    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: 1,
        name: 'Laptop',
        price: 50000,
        stockQuantity: 10,
        categoryId: 1,
        categoryName: 'Electronics',
        isActive: true,
        createdAt: '2026-12-07T00:00:00Z'
      }
    ]);
  });
});