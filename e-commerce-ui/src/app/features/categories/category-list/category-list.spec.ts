import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { CategoryList } from './category-list';
import { CategoryService } from '../../../services/category.service';

describe('CategoryList', () => {

  const categoryServiceMock = {
    getAll: vi.fn().mockReturnValue(of([
      {
        id: 1,
        name: 'Electronics',
        description: 'Electronic products',
        isActive: true,
        createdAt: '2026-12-07T00:00:00Z',
        productCount: 2
      }
    ]))
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoryList],
      providers: [
        {
          provide: CategoryService,
          useValue: categoryServiceMock
        }
      ]
    }).compileComponents();
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(CategoryList);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load categories', () => {
    const fixture = TestBed.createComponent(CategoryList);

    fixture.detectChanges();

    expect(categoryServiceMock.getAll).toHaveBeenCalledOnce();

    expect(fixture.nativeElement.textContent)
      .toContain('Electronics');
  });
});