import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { ProductList } from './product-list';
import { ProductService } from '../../../services/product.service';

describe('ProductList', () => {

  const productServiceMock = {
    getAll: vi.fn().mockReturnValue(of([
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
    ]))
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        {
          provide: ProductService,
          useValue: productServiceMock
        }
      ]
    }).compileComponents();
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(ProductList);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load products', () => {
    const fixture = TestBed.createComponent(ProductList);

    fixture.detectChanges();

    expect(productServiceMock.getAll).toHaveBeenCalledOnce();

    expect(fixture.nativeElement.textContent)
      .toContain('Laptop');
  });
});