export interface Inventory {
  productId: number;
  productName: string;
  categoryName: string;
  price: number;
  stockQuantity: number;
  reorderLevel: number;
  isLowStock: boolean;
}

export interface StockAdjustment {
  quantityChange: number;
  reason: string;
}