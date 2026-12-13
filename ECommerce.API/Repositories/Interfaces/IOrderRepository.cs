
using ECommerce.API.Models;

namespace ECommerce.API.Repositories.Interfaces;

public interface IOrderRepository
{
    Task<Order> CreateOrderAsync(
        Order order,
        Payment payment,
        int cartId);

    Task<List<Order>> GetOrdersByUserIdAsync(int userId);

    Task<Order?> GetOrderByIdAsync(int orderId);

    Task<Order?> GetOrderByIdAndUserIdAsync(
        int orderId,
        int userId);

    Task UpdateOrderAsync(Order order);

    Task<bool> CancelOrderAsync(int orderId, int userId);
}
