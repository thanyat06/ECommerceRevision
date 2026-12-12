export interface Dashboard {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
  pendingOrders: number;
  recentOrders: RecentOrder[];
  topSellingProducts: TopSellingProduct[];
}

export interface RecentOrder {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
}

export interface TopSellingProduct {
  productId: number;
  productName: string;
  totalQuantitySold: number;
  totalSales: number;
}