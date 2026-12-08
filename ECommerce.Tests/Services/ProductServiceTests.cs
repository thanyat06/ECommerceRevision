using ECommerce.API.DTOs.Products;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.Services;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _productRepository;
    private readonly Mock<ICategoryRepository> _categoryRepository;
    private readonly ProductService _service;

    public ProductServiceTests()
    {
        _productRepository = new Mock<IProductRepository>();
        _categoryRepository = new Mock<ICategoryRepository>();

        _service = new ProductService(
            _productRepository.Object,
            _categoryRepository.Object);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsProducts()
    {
        _productRepository.Setup(x => x.GetAllAsync())
            .ReturnsAsync(new List<Product>
            {
                new()
                {
                    Id = 1,
                    Name = "Laptop",
                    Price = 50000,
                    CategoryId = 1,
                    Category = new Category
                    {
                        Id = 1,
                        Name = "Electronics"
                    }
                }
            });

        var result = await _service.GetAllAsync();

        Assert.Single(result);
        Assert.Equal("Electronics", result[0].CategoryName);
    }

    [Fact]
    public async Task CreateAsync_CreatesProduct()
    {
        var dto = new CreateProductDto
        {
            Name = "Laptop",
            Price = 50000,
            StockQuantity = 10,
            CategoryId = 1
        };

        _categoryRepository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(new Category
            {
                Id = 1,
                Name = "Electronics"
            });

        _productRepository.Setup(x => x.CreateAsync(It.IsAny<Product>()))
            .ReturnsAsync((Product p) =>
            {
                p.Id = 1;
                return p;
            });

        var result = await _service.CreateAsync(dto);

        Assert.Equal(1, result.Id);
        Assert.Equal("Laptop", result.Name);
        Assert.Equal("Electronics", result.CategoryName);
    }

    [Fact]
    public async Task CreateAsync_ThrowsException_WhenCategoryMissing()
    {
        _categoryRepository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync((Category?)null);

        var dto = new CreateProductDto
        {
            Name = "Laptop",
            Price = 50000,
            StockQuantity = 10,
            CategoryId = 1
        };

        await Assert.ThrowsAsync<KeyNotFoundException>(
            () => _service.CreateAsync(dto));
    }

    [Fact]
    public async Task CreateAsync_ThrowsException_WhenPriceInvalid()
    {
        var dto = new CreateProductDto
        {
            Name = "Laptop",
            Price = 0,
            StockQuantity = 10,
            CategoryId = 1
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));
    }

    [Fact]
    public async Task CreateAsync_ThrowsException_WhenStockNegative()
    {
        var dto = new CreateProductDto
        {
            Name = "Laptop",
            Price = 50000,
            StockQuantity = -1,
            CategoryId = 1
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalse_WhenNotFound()
    {
        _productRepository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync((Product?)null);

        var result = await _service.DeleteAsync(1);

        Assert.False(result);
    }

    [Fact]
public async Task UpdateAsync_UpdatesProduct()
{
    var category = new Category
    {
        Id = 1,
        Name = "Electronics"
    };

    var product = new Product
    {
        Id = 1,
        Name = "Laptop",
        Price = 50000,
        StockQuantity = 10,
        CategoryId = 1,
        Category = category
    };

    _productRepository.Setup(x => x.GetByIdAsync(1))
        .ReturnsAsync(product);

    _categoryRepository.Setup(x => x.GetByIdAsync(1))
        .ReturnsAsync(category);

    var dto = new UpdateProductDto
    {
        Name = "Updated Laptop",
        Price = 55000,
        StockQuantity = 15,
        CategoryId = 1,
        IsActive = true
    };

    var result = await _service.UpdateAsync(1, dto);

    Assert.NotNull(result);
    Assert.Equal("Updated Laptop", result.Name);
    Assert.Equal(55000, result.Price);

    _productRepository.Verify(
        x => x.UpdateAsync(product), Times.Once);
}

[Fact]
public async Task DeleteAsync_DeletesProduct_WhenExists()
{
    var product = new Product
    {
        Id = 1,
        Name = "Laptop",
        Price = 50000,
        CategoryId = 1,
        Category = new Category
        {
            Id = 1,
            Name = "Electronics"
        }
    };

    _productRepository.Setup(x => x.GetByIdAsync(1))
        .ReturnsAsync(product);

    var result = await _service.DeleteAsync(1);

    Assert.True(result);

    _productRepository.Verify(
        x => x.DeleteAsync(product), Times.Once);
}
}