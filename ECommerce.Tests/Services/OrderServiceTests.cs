using ECommerce.API.DTOs.Orders;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using ECommerce.API.Services.Interfaces;
using Moq;
using Xunit;

namespace ECommerce.Tests.Services;

public class OrderServiceTests
{
    private readonly Mock<ICartRepository> _cartRepository = new();
    private readonly Mock<IOrderRepository> _orderRepository = new();
    private readonly Mock<IPaymentService> _paymentService = new();

    private OrderService CreateService()
    {
        return new OrderService(
            _cartRepository.Object,
            _orderRepository.Object,
            _paymentService.Object);
    }

    [Fact]
    public async Task CheckoutAsync_EmptyCart_ThrowsException()
    {
        _cartRepository.Setup(x => x.GetByUserIdAsync(1))
            .ReturnsAsync((Cart?)null);

        var service = CreateService();

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CheckoutAsync(1, new CheckoutDto()));
    }

    [Fact]
    public async Task CheckoutAsync_PaymentFails_DoesNotCreateOrder()
    {
        var cart = new Cart
        {
            Id = 1,
            UserId = 1,
            CartItems = new List<CartItem>
            {
                new()
                {
                    ProductId = 1,
                    Quantity = 2,
                    Product = new Product
                    {
                        Id = 1,
                        Name = "Keyboard",
                        Price = 500,
                        StockQuantity = 10,
                        IsActive = true
                    }
                }
            }
        };

        _cartRepository.Setup(x => x.GetByUserIdAsync(1))
            .ReturnsAsync(cart);

        _paymentService.Setup(x =>
            x.ProcessPaymentAsync(1000, "UPI"))
            .ReturnsAsync(new PaymentResult
            {
                IsSuccessful = false,
                Message = "Payment failed."
            });

        var service = CreateService();

        var dto = new CheckoutDto
        {
            FullName = "Test Customer",
            AddressLine1 = "Street 1",
            City = "Chennai",
            State = "Tamil Nadu",
            PostalCode = "600001",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CheckoutAsync(1, dto));

        _orderRepository.Verify(
            x => x.CreateOrderAsync(
                It.IsAny<Order>(),
                It.IsAny<Payment>(),
                It.IsAny<int>()),
            Times.Never);
    }

    [Fact]
    public async Task CheckoutAsync_ValidCart_CreatesOrder()
    {
        var cart = new Cart
        {
            Id = 1,
            UserId = 1,
            CartItems = new List<CartItem>
            {
                new()
                {
                    ProductId = 1,
                    Quantity = 2,
                    Product = new Product
                    {
                        Id = 1,
                        Name = "Keyboard",
                        Price = 500,
                        StockQuantity = 10,
                        IsActive = true
                    }
                }
            }
        };

        _cartRepository.Setup(x => x.GetByUserIdAsync(1))
            .ReturnsAsync(cart);

        _paymentService.Setup(x =>
            x.ProcessPaymentAsync(1000, "UPI"))
            .ReturnsAsync(new PaymentResult
            {
                IsSuccessful = true,
                TransactionReference = "TEST123"
            });

        _orderRepository.Setup(x => x.CreateOrderAsync(
                It.IsAny<Order>(),
                It.IsAny<Payment>(),
                1))
            .ReturnsAsync((Order order, Payment payment, int cartId) =>
            {
                order.Id = 101;
                order.TotalAmount = 1000;
                order.OrderItems.Add(new OrderItem
                {
                    ProductId = 1,
                    ProductName = "Keyboard",
                    UnitPrice = 500,
                    Quantity = 2
                });
                order.Payment = payment;
                return order;
            });

        var service = CreateService();

        var result = await service.CheckoutAsync(1, new CheckoutDto
        {
            FullName = "Test Customer",
            AddressLine1 = "Street 1",
            City = "Chennai",
            State = "Tamil Nadu",
            PostalCode = "600001",
            PaymentMethod = "UPI"
        });

        Assert.Equal(101, result.OrderId);
        Assert.Equal(1000, result.TotalAmount);
        Assert.Equal("Completed", result.PaymentStatus);
    }
}