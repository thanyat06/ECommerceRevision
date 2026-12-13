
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
        // Total products.
        var totalProducts = await _context.Products
            .AsNoTracking()
            .CountAsync();

        // Total users.
        var totalUsers = await _context.ApplicationUsers
            .AsNoTracking()
            .CountAsync();

        // Total orders.
        var totalOrders = await _context.Orders
            .AsNoTracking()
            .CountAsync();

        // Revenue from completed payments, excluding cancelled orders.
        var totalRevenue = await _context.Payments
            .AsNoTracking()
            .Where(p =>
                p.PaymentStatus == PaymentStatus.Completed &&
                p.Order.OrderStatus != OrderStatus.Cancelled)
            .Select(p => p.Order.TotalAmount)
            .SumAsync();

        // Products that have reached their reorder level.
        var lowStockProducts = await _context.Products
            .AsNoTracking()
            .CountAsync(p =>
                p.IsActive &&
                p.StockQuantity <= p.ReorderLevel);

        // Confirmed and processing orders.
        var pendingOrders = await _context.Orders
            .AsNoTracking()
            .CountAsync(o =>
                o.OrderStatus == OrderStatus.Confirmed ||
                o.OrderStatus == OrderStatus.Processing);

        // Recent orders using DTO projection.
        var recentOrders = await _context.Orders
            .AsNoTracking()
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

        // Top-selling products using SQL-translatable aggregation.
        var topSellingProducts = await _context.OrderItems
            .AsNoTracking()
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

                // Subtotal is calculated/unmapped.
                // Use mapped columns for EF Core SQL translation.
                TotalSales = group.Sum(x => x.UnitPrice * x.Quantity)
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
