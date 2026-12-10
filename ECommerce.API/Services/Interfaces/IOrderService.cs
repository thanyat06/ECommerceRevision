using ECommerce.API.DTOs.Orders;

namespace ECommerce.API.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponseDto> CheckoutAsync(
        int userId, CheckoutDto dto);

    Task<List<OrderResponseDto>> GetMyOrdersAsync(int userId);

    Task<OrderResponseDto> GetMyOrderAsync(
        int userId, int orderId);

    Task CancelOrderAsync(int userId, int orderId);

    Task UpdateStatusAsync(int orderId, string status);
}