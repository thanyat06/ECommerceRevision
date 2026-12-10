
using ECommerce.API.DTOs.Products;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;
using Xunit;

namespace ECommerce.Tests.Services;

public class ProductSearchTests
{
    [Fact]
    public async Task SearchAsync_InvalidPriceRange_ThrowsException()
    {
        // Arrange
        var repository = new Mock<IProductRepository>();
        var categoryRepository = new Mock<ICategoryRepository>();

        var service = new ProductService(
            repository.Object,
            categoryRepository.Object);

        var search = new ProductSearchDto
        {
            MinPrice = 500,
            MaxPrice = 100
        };

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(
            () => service.SearchAsync(search));

        repository.Verify(
            x => x.SearchAsync(It.IsAny<ProductSearchDto>()),
            Times.Never);
    }

    [Fact]
    public async Task SearchAsync_ReturnsPagedProducts()
    {
        // Arrange
        var repository = new Mock<IProductRepository>();
        var categoryRepository = new Mock<ICategoryRepository>();

        var products = new List<Product>
        {
            new()
            {
                Id = 1,
                Name = "Keyboard",
                Description = "Mechanical keyboard",
                Price = 1000,
                StockQuantity = 10,
                CategoryId = 1,
                Category = new Category
                {
                    Id = 1,
                    Name = "Electronics"
                },
                IsActive = true
            }
        };

        repository.Setup(x => x.SearchAsync(
                It.IsAny<ProductSearchDto>()))
            .ReturnsAsync(((IEnumerable<Product>)products, 1));

        var service = new ProductService(
            repository.Object,
            categoryRepository.Object);

        // Act
        var result = await service.SearchAsync(
            new ProductSearchDto());

        // Assert
        Assert.Single(result.Products);
        Assert.Equal(1, result.TotalCount);
        Assert.Equal(1, result.TotalPages);
        Assert.Equal(1, result.PageNumber);
        Assert.Equal(10, result.PageSize);
    }
}
