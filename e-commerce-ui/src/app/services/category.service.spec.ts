import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { CategoryService } from './category.service';
import { environment } from '../../environments/environment';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('CategoryService', () => {

  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retrieve categories', () => {
    const mockCategories = [
      {
        id: 1,
        name: 'Electronics',
        description: 'Electronic items',
        isActive: true,
        createdAt: '2026-12-07T00:00:00Z',
        productCount: 2
      }
    ];

    service.getAll().subscribe(result => {
      expect(result).toEqual(mockCategories);
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/categories`
    );

    expect(request.request.method).toBe('GET');

    request.flush(mockCategories);
  });

  it('should create a category', () => {
    const category = {
      name: 'Clothing',
      description: 'Clothing products'
    };

    service.create(category).subscribe(result => {
      expect(result.name).toBe('Clothing');
    });

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/categories`
    );

    expect(request.request.method).toBe('POST');

    request.flush({
      id: 2,
      ...category,
      isActive: true,
      productCount: 0,
      createdAt: '2026-12-07T00:00:00Z'
    });
  });
});