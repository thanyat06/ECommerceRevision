import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { PagedProducts, ProductSearch } from '../models/product-search';

@Injectable({
  providedIn: 'root'
})
export class ProductSearchService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/products/search`;

  searchProducts(filters: ProductSearch): Observable<PagedProducts> {
    let params = new HttpParams()
      .set('sortBy', filters.sortBy)
      .set('sortOrder', filters.sortOrder)
      .set('pageNumber', filters.pageNumber)
      .set('pageSize', filters.pageSize);

    if (filters.searchTerm)
      params = params.set('searchTerm', filters.searchTerm);

    if (filters.categoryId)
      params = params.set('categoryId', filters.categoryId);

    if (filters.minPrice !== undefined)
      params = params.set('minPrice', filters.minPrice);

    if (filters.maxPrice !== undefined)
      params = params.set('maxPrice', filters.maxPrice);

    return this.http.get<PagedProducts>(this.apiUrl, { params });
  }
}