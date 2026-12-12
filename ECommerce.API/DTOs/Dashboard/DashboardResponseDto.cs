namespace ECommerce.API.DTOs.Dashboard;

public class DashboardResponseDto
{
    public int TotalProducts { get; set; }

    public int TotalUsers { get; set; }

    public int TotalOrders { get; set; }

    public decimal TotalRevenue { get; set; }

    public int LowStockProducts { get; set; }

    public int PendingOrders { get; set; }

    public List<RecentOrderDto> RecentOrders { get; set; } = [];

    public List<TopSellingProductDto> TopSellingProducts { get; set; } = [];
}

public class RecentOrderDto
{
    public int OrderId { get; set; }

    public DateTime OrderDate { get; set; }

    public decimal TotalAmount { get; set; }

    public string OrderStatus { get; set; } = string.Empty;
}

public class TopSellingProductDto
{
    public int ProductId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public int TotalQuantitySold { get; set; }

    public decimal TotalSales { get; set; }
}