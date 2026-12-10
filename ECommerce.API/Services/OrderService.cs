
using ECommerce.API.DTOs.Orders;
using ECommerce.API.Enums;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class OrderService : IOrderService
{
    private readonly ICartRepository _cartRepository;
    private readonly IOrderRepository _orderRepository;
    private readonly IPaymentService _paymentService;

    public OrderService(
        ICartRepository cartRepository,
        IOrderRepository orderRepository,
        IPaymentService paymentService)
    {
        _cartRepository = cartRepository;
        _orderRepository = orderRepository;
        _paymentService = paymentService;
    }

    public async Task<OrderResponseDto> CheckoutAsync(
        int userId,
        CheckoutDto dto)
    {
        var cart = await _cartRepository.GetByUserIdAsync(userId);

        if (cart is null || !cart.CartItems.Any())
            throw new InvalidOperationException("Your cart is empty.");

        if (cart.CartItems.Any(i =>
            i.Product is null ||
            !i.Product.IsActive ||
            i.Quantity <= 0 ||
            i.Quantity > i.Product.StockQuantity))
        {
            throw new InvalidOperationException(
                "One or more cart items are unavailable or exceed stock.");
        }

        var estimatedTotal = cart.CartItems.Sum(i =>
            i.Product.Price * i.Quantity);

        var paymentResult = await _paymentService.ProcessPaymentAsync(
            estimatedTotal,
            dto.PaymentMethod);

        if (!paymentResult.IsSuccessful)
        {
            throw new InvalidOperationException(
                paymentResult.Message);
        }

        var address = string.Join(", ",
            new[]
            {
                dto.FullName,
                dto.AddressLine1,
                dto.AddressLine2,
                dto.City,
                dto.State,
                dto.PostalCode
            }.Where(x => !string.IsNullOrWhiteSpace(x)));

        var order = new Order
        {
            UserId = userId,
            ShippingAddress = address,
            OrderStatus = OrderStatus.Confirmed
        };

        var payment = new Payment
        {
            PaymentMethod = dto.PaymentMethod,
            PaymentStatus = dto.PaymentMethod == "CashOnDelivery"
                ? PaymentStatus.Pending
                : PaymentStatus.Completed,
            TransactionReference = paymentResult.TransactionReference,
            PaymentDate = DateTime.UtcNow
        };

        var createdOrder = await _orderRepository.CreateOrderAsync(
            order, payment, cart.Id);

        return MapOrder(createdOrder);
    }

    public async Task<List<OrderResponseDto>> GetMyOrdersAsync(
        int userId)
    {
        var orders =
            await _orderRepository.GetOrdersByUserIdAsync(userId);

        return orders.Select(MapOrder).ToList();
    }

    public async Task<OrderResponseDto> GetMyOrderAsync(
        int userId,
        int orderId)
    {
        var order = await _orderRepository
            .GetOrderByIdAndUserIdAsync(orderId, userId);

        if (order is null)
            throw new KeyNotFoundException("Order not found.");

        return MapOrder(order);
    }

    public async Task CancelOrderAsync(int userId, int orderId)
    {
        var cancelled = await _orderRepository.CancelOrderAsync(
            orderId, userId);

        if (!cancelled)
            throw new KeyNotFoundException("Order not found.");
    }

    public async Task UpdateStatusAsync(int orderId, string status)
    {
        if (!Enum.TryParse<OrderStatus>(
            status, true, out var orderStatus))
        {
            throw new ArgumentException("Invalid order status.");
        }

        // Cancellation must use CancelOrderAsync so stock and payment
        // status are handled by the cancellation workflow.
        if (orderStatus == OrderStatus.Cancelled)
        {
            throw new InvalidOperationException(
                "Use the cancellation workflow to cancel an order.");
        }

        var order = await _orderRepository.GetOrderByIdAsync(orderId);

        if (order is null)
            throw new KeyNotFoundException("Order not found.");

        if (order.OrderStatus == OrderStatus.Cancelled ||
            order.OrderStatus == OrderStatus.Delivered)
        {
            throw new InvalidOperationException(
                "This order can no longer be updated.");
        }

        order.OrderStatus = orderStatus;

        await _orderRepository.UpdateOrderAsync(order);
    }

    private static OrderResponseDto MapOrder(Order order)
    {
        return new OrderResponseDto
        {
            OrderId = order.Id,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            OrderStatus = order.OrderStatus.ToString(),
            ShippingAddress = order.ShippingAddress,
            PaymentMethod = order.Payment?.PaymentMethod ?? "",
            PaymentStatus = order.Payment?.PaymentStatus.ToString() ?? "",
            Items = order.OrderItems.Select(i =>
                new OrderItemResponseDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.ProductName,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    Subtotal = i.UnitPrice * i.Quantity
                }).ToList()
        };
    }
}
