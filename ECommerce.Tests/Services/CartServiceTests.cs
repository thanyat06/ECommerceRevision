using ECommerce.API.DTOs.Cart;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;
using Xunit;

namespace ECommerce.Tests.Services;

public class CartServiceTests
{
    [Fact]
    public async Task AddItemAsync_InsufficientStock_ThrowsException()
    {
        var cartRepository = new Mock<ICartRepository>();
        var productRepository = new Mock<IProductRepository>();

        productRepository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(new Product
            {
                Id = 1,
                Name = "Keyboard",
                Price = 1000,
                StockQuantity = 2,
                IsActive = true
            });

        var service = new CartService(
            cartRepository.Object,
            productRepository.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.AddItemAsync(
                1,
                new AddCartItemDto
                {
                    ProductId = 1,
                    Quantity = 5
                }));

        cartRepository.Verify(
            x => x.AddItemAsync(It.IsAny<CartItem>()),
            Times.Never);
    }

    [Fact]
    public async Task AddItemAsync_ProductNotFound_ThrowsException()
    {
        var cartRepository = new Mock<ICartRepository>();
        var productRepository = new Mock<IProductRepository>();

        productRepository.Setup(x => x.GetByIdAsync(99))
            .ReturnsAsync((Product?)null);

        var service = new CartService(
            cartRepository.Object,
            productRepository.Object);

        await Assert.ThrowsAsync<KeyNotFoundException>(
            () => service.AddItemAsync(
                1,
                new AddCartItemDto
                {
                    ProductId = 99,
                    Quantity = 1
                }));
    }
}