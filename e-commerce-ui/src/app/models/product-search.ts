export interface ProductSearch {
  searchTerm?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy: string;
  sortOrder: string;
  pageNumber: number;
  pageSize: number;
}

export interface PagedProducts {
  products: import('./product').Product[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}