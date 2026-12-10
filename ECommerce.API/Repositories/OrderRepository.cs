
using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly ApplicationDbContext _context;

    public OrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Order> CreateOrderAsync(
        Order order,
        Payment payment,
        int cartId)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var cart = await _context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(c =>
                    c.Id == cartId && c.UserId == order.UserId);

            if (cart is null || !cart.CartItems.Any())
                throw new InvalidOperationException("Cart is empty.");

            decimal total = 0;

            foreach (var item in cart.CartItems)
            {
                var product = await _context.Products
                    .FirstOrDefaultAsync(p =>
                        p.Id == item.ProductId && p.IsActive);

                if (product is null)
                {
                    throw new InvalidOperationException(
                        "A product in your cart is unavailable.");
                }

                if (item.Quantity <= 0)
                {
                    throw new InvalidOperationException(
                        "Cart item quantity must be greater than zero.");
                }

                if (product.StockQuantity < item.Quantity)
                {
                    throw new InvalidOperationException(
                        $"Insufficient stock for {product.Name}.");
                }

                // Use the current database price, not a client price.
                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    UnitPrice = product.Price,
                    Quantity = item.Quantity
                };

                order.OrderItems.Add(orderItem);

                total += orderItem.UnitPrice * orderItem.Quantity;

                // Atomically deduct stock only if sufficient stock remains.
                var updatedRows = await _context.Products
                    .Where(p =>
                        p.Id == product.Id &&
                        p.IsActive &&
                        p.StockQuantity >= item.Quantity)
                    .ExecuteUpdateAsync(setters =>
                        setters.SetProperty(
                            p => p.StockQuantity,
                            p => p.StockQuantity - item.Quantity));

                if (updatedRows == 0)
                {
                    throw new InvalidOperationException(
                        $"Insufficient stock for {product.Name}.");
                }
            }

            order.TotalAmount = total;

            // Preserve the PaymentStatus selected by OrderService.
            payment.Order = order;
            order.Payment = payment;

            _context.Orders.Add(order);

            // Save order and payment within the transaction.
            await _context.SaveChangesAsync();

            // Remove purchased cart items, but retain the cart.
            _context.CartItems.RemoveRange(cart.CartItems);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return order;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<List<Order>> GetOrdersByUserIdAsync(int userId)
    {
        return await _context.Orders
            .AsNoTracking()
            .Include(o => o.OrderItems)
            .Include(o => o.Payment)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
    }

    public async Task<Order?> GetOrderByIdAsync(int orderId)
    {
        return await _context.Orders
            .Include(o => o.OrderItems)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == orderId);
    }

    public async Task<Order?> GetOrderByIdAndUserIdAsync(
        int orderId,
        int userId)
    {
        return await _context.Orders
            .AsNoTracking()
            .Include(o => o.OrderItems)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o =>
                o.Id == orderId && o.UserId == userId);
    }

    public async Task UpdateOrderAsync(Order order)
    {
        _context.Orders.Update(order);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> CancelOrderAsync(
        int orderId,
        int userId)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .Include(o => o.Payment)
                .FirstOrDefaultAsync(o =>
                    o.Id == orderId && o.UserId == userId);

            if (order is null)
                return false;

            if (order.OrderStatus !=
                ECommerce.API.Enums.OrderStatus.Confirmed)
            {
                throw new InvalidOperationException(
                    "Only confirmed orders can be cancelled.");
            }

            foreach (var item in order.OrderItems)
            {
                var product = await _context.Products
                    .FirstOrDefaultAsync(p => p.Id == item.ProductId);

                if (product is not null)
                    product.StockQuantity += item.Quantity;
            }

            order.OrderStatus =
                ECommerce.API.Enums.OrderStatus.Cancelled;

            if (order.Payment is not null &&
                order.Payment.PaymentMethod != "CashOnDelivery")
            {
                order.Payment.PaymentStatus =
                    ECommerce.API.Enums.PaymentStatus.Refunded;
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return true;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}
