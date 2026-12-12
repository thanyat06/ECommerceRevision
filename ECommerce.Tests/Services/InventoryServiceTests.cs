using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.Services;

public class InventoryServiceTests
{
    private readonly Mock<IInventoryRepository> _repository;
    private readonly InventoryService _service;

    public InventoryServiceTests()
    {
        _repository = new Mock<IInventoryRepository>();
        _service = new InventoryService(_repository.Object);
    }

    [Fact]
    public async Task GetInventoryAsync_ReturnsAllProducts()
    {
        var products = new List<Product>
        {
            new()
            {
                Id = 1,
                Name = "Laptop",
                Price = 50000,
                StockQuantity = 3,
                ReorderLevel = 5,
                Category = new()
                {
                    Name = "Electronics"
                }
            },
            new()
            {
                Id = 2,
                Name = "Mouse",
                Price = 500,
                StockQuantity = 20,
                ReorderLevel = 5,
                Category = new()
                {
                    Name = "Accessories"
                }
            }
        };

        _repository
            .Setup(r => r.GetInventoryAsync())
            .ReturnsAsync(products);

        var result = await _service.GetInventoryAsync();

        Assert.Equal(2, result.Count);
        Assert.True(result[0].IsLowStock);
        Assert.False(result[1].IsLowStock);
    }

    [Fact]
    public async Task AdjustStockAsync_ZeroQuantity_ThrowsException()
    {
        var dto = new ECommerce.API.DTOs.Inventory.StockAdjustmentDto
        {
            QuantityChange = 0,
            Reason = "Test adjustment"
        };

        await Assert.ThrowsAsync<ArgumentException>(() =>
            _service.AdjustStockAsync(1, dto, "admin-id"));

        _repository.Verify(
            r => r.AdjustStockAsync(
                It.IsAny<int>(),
                It.IsAny<int>(),
                It.IsAny<string>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task AdjustStockAsync_ProductNotFound_ReturnsFalse()
    {
        var dto = new ECommerce.API.DTOs.Inventory.StockAdjustmentDto
        {
            QuantityChange = 5,
            Reason = "Restocking"
        };

        _repository
            .Setup(r => r.AdjustStockAsync(
                100, 5, "Restocking", "admin-id"))
            .ReturnsAsync((Inventory?)null);

        var result = await _service.AdjustStockAsync(
            100, dto, "admin-id");

        Assert.False(result);
    }

    [Fact]
    public async Task AdjustStockAsync_ValidAdjustment_ReturnsTrue()
    {
        var dto = new ECommerce.API.DTOs.Inventory.StockAdjustmentDto
        {
            QuantityChange = 10,
            Reason = "New stock received"
        };

        _repository
            .Setup(r => r.AdjustStockAsync(
                1, 10, "New stock received", "admin-id"))
            .ReturnsAsync(new Inventory
            {
                ProductId = 1,
                QuantityBefore = 5,
                QuantityAfter = 15,
                QuantityChanged = 10
            });

        var result = await _service.AdjustStockAsync(
            1, dto, "admin-id");

        Assert.True(result);
    }
}