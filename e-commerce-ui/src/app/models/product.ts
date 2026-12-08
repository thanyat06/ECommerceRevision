export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateProduct {
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
}

export interface UpdateProduct {
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  isActive: boolean;
}