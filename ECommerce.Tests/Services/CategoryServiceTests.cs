using ECommerce.API.DTOs.Categories;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.Services;

public class CategoryServiceTests
{
    private readonly Mock<ICategoryRepository> _repository;
    private readonly CategoryService _service;

    public CategoryServiceTests()
    {
        _repository = new Mock<ICategoryRepository>();
        _service = new CategoryService(_repository.Object);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsCategories()
    {
        _repository.Setup(x => x.GetAllAsync())
            .ReturnsAsync(new List<Category>
            {
                new() { Id = 1, Name = "Electronics" },
                new() { Id = 2, Name = "Clothing" }
            });

        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsCategory_WhenExists()
    {
        _repository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(new Category
            {
                Id = 1,
                Name = "Electronics"
            });

        var result = await _service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Electronics", result.Name);
    }

    [Fact]
    public async Task CreateAsync_CreatesCategory()
    {
        var dto = new CreateCategoryDto
        {
            Name = "Electronics",
            Description = "Electronic products"
        };

        _repository.Setup(x => x.GetByNameAsync("Electronics"))
            .ReturnsAsync((Category?)null);

        _repository.Setup(x => x.CreateAsync(It.IsAny<Category>()))
            .ReturnsAsync((Category c) =>
            {
                c.Id = 1;
                return c;
            });

        var result = await _service.CreateAsync(dto);

        Assert.Equal(1, result.Id);
        Assert.Equal("Electronics", result.Name);
    }

    [Fact]
    public async Task CreateAsync_ThrowsException_WhenDuplicate()
    {
        _repository.Setup(x => x.GetByNameAsync("Electronics"))
            .ReturnsAsync(new Category
            {
                Id = 1,
                Name = "Electronics"
            });

        var dto = new CreateCategoryDto
        {
            Name = "Electronics"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.CreateAsync(dto));
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalse_WhenNotFound()
    {
        _repository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync((Category?)null);

        var result = await _service.DeleteAsync(1);

        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_ThrowsException_WhenProductsExist()
    {
        _repository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(new Category
            {
                Id = 1,
                Name = "Electronics",
                Products = new List<Product>
                {
                    new() { Id = 1, Name = "Laptop" }
                }
            });

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.DeleteAsync(1));
    }

    [Fact]
    public async Task UpdateAsync_UpdatesCategory()
    {
        var category = new Category
        {
            Id = 1,
            Name = "Electronics"
        };

        _repository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(category);

        _repository.Setup(x => x.GetByNameAsync("Updated Electronics"))
            .ReturnsAsync((Category?)null);

        var dto = new UpdateCategoryDto
        {
            Name = "Updated Electronics",
            IsActive = true
        };

        var result = await _service.UpdateAsync(1, dto);

        Assert.NotNull(result);
        Assert.Equal("Updated Electronics", result.Name);

        _repository.Verify(
            x => x.UpdateAsync(category), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_DeletesCategory_WhenNoProductsExist()
    {
        var category = new Category
        {
            Id = 1,
            Name = "Electronics"
        };

        _repository.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(category);

        _repository.Setup(x => x.DeleteAsync(category))
            .ReturnsAsync(true);

        var result = await _service.DeleteAsync(1);

        Assert.True(result);

        _repository.Verify(
            x => x.DeleteAsync(category), Times.Once);
    }

}