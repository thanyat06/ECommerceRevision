using ECommerce.API.Data;
using ECommerce.API.DTOs.Dashboard;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Enums;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly ApplicationDbContext _context;

    public DashboardRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardResponseDto> GetDashboardAsync()
    {
        var totalProducts = await _context.Products.CountAsync();

        var totalUsers = await _context.ApplicationUsers.CountAsync();

        var totalOrders = await _context.Orders.CountAsync();

        var totalRevenue = await _context.Payments
            .Where(p =>
                p.PaymentStatus == PaymentStatus.Completed &&
                p.Order.OrderStatus != OrderStatus.Cancelled)
            .Select(p => p.Order.TotalAmount)
            .SumAsync();

        var lowStockProducts = await _context.Products
            .CountAsync(p =>
                p.IsActive &&
                p.StockQuantity <= p.ReorderLevel);

        var pendingOrders = await _context.Orders
            .CountAsync(o =>
                o.OrderStatus == OrderStatus.Confirmed ||
                o.OrderStatus == OrderStatus.Processing);

        var recentOrders = await _context.Orders
            .OrderByDescending(o => o.OrderDate)
            .Take(5)
            .Select(o => new RecentOrderDto
            {
                OrderId = o.Id,
                OrderDate = o.OrderDate,
                TotalAmount = o.TotalAmount,
                OrderStatus = o.OrderStatus.ToString()
            })
            .ToListAsync();

        // GROUP BY: aggregate sales quantity and amount by product.
        var topSellingProducts = await _context.OrderItems
            .Where(oi =>
                oi.Order.OrderStatus != OrderStatus.Cancelled)
            .GroupBy(oi => new
            {
                oi.ProductId,
                oi.ProductName
            })
            .Select(group => new TopSellingProductDto
            {
                ProductId = group.Key.ProductId,
                ProductName = group.Key.ProductName,
                TotalQuantitySold = group.Sum(x => x.Quantity),
                TotalSales = group.Sum(x => x.Subtotal)
            })
            .OrderByDescending(x => x.TotalQuantitySold)
            .Take(5)
            .ToListAsync();

        return new DashboardResponseDto
        {
            TotalProducts = totalProducts,
            TotalUsers = totalUsers,
            TotalOrders = totalOrders,
            TotalRevenue = totalRevenue,
            LowStockProducts = lowStockProducts,
            PendingOrders = pendingOrders,
            RecentOrders = recentOrders,
            TopSellingProducts = topSellingProducts
        };
    }
}