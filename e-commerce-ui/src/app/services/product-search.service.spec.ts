import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { ProductSearchService } from './product-search.service';
import { environment } from '../../environments/environment';

describe('ProductSearchService', () => {
  let service: ProductSearchService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductSearchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should send search and pagination parameters', () => {
    service.searchProducts({
      searchTerm: 'keyboard',
      sortBy: 'price',
      sortOrder: 'asc',
      pageNumber: 1,
      pageSize: 8
    }).subscribe();

    const request = httpMock.expectOne(
      req => req.url ===
        `${environment.apiBaseUrl}/products/search`
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('searchTerm'))
      .toBe('keyboard');
    expect(request.request.params.get('sortBy'))
      .toBe('price');
    expect(request.request.params.get('pageNumber'))
      .toBe('1');

    request.flush({
      products: [],
      pageNumber: 1,
      pageSize: 8,
      totalCount: 0,
      totalPages: 0
    });
  });
});