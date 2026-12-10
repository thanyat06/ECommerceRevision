using ECommerce.API.DTOs.Products;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<List<ProductResponseDto>> GetAllAsync()
    {
        var products = await _productRepository.GetAllAsync();

        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductResponseDto?> GetByIdAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid product ID.");

        var product = await _productRepository.GetByIdAsync(id);

        return product == null ? null : MapToDto(product);
    }

    public async Task<List<ProductResponseDto>> GetByCategoryIdAsync(
        int categoryId)
    {
        if (categoryId <= 0)
            throw new ArgumentException("Invalid category ID.");

        var category = await _categoryRepository.GetByIdAsync(categoryId);

        if (category == null)
            throw new KeyNotFoundException("Category not found.");

        var products = await _productRepository
            .GetByCategoryIdAsync(categoryId);

        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductResponseDto> CreateAsync(
        CreateProductDto dto)
    {
        ValidateProduct(dto.Name, dto.Price, dto.StockQuantity);

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new KeyNotFoundException("Category not found.");

        var product = new Product
        {
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            Price = dto.Price,
            StockQuantity = dto.StockQuantity,
            CategoryId = dto.CategoryId,
            Category = category
        };

        var created = await _productRepository.CreateAsync(product);

        created.Category = category;

        return MapToDto(created);
    }

    public async Task<ProductResponseDto?> UpdateAsync(
        int id, UpdateProductDto dto)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid product ID.");

        ValidateProduct(dto.Name, dto.Price, dto.StockQuantity);

        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return null;

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new KeyNotFoundException("Category not found.");

        product.Name = dto.Name.Trim();
        product.Description = dto.Description?.Trim();
        product.Price = dto.Price;
        product.StockQuantity = dto.StockQuantity;
        product.CategoryId = dto.CategoryId;
        product.Category = category;
        product.IsActive = dto.IsActive;

        await _productRepository.UpdateAsync(product);

        return MapToDto(product);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid product ID.");

        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return false;

        await _productRepository.DeleteAsync(product);

        return true;
    }

    private static void ValidateProduct(
        string name, decimal price, int stockQuantity)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length < 2)
            throw new ArgumentException("Product name must contain at least 2 characters.");

        if (price <= 0)
            throw new ArgumentException("Product price must be greater than zero.");

        if (stockQuantity < 0)
            throw new ArgumentException("Stock quantity cannot be negative.");
    }

    private static ProductResponseDto MapToDto(Product product)
    {
        return new ProductResponseDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            CategoryId = product.CategoryId,
            CategoryName = product.Category.Name,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt
        };
    }

    public async Task<PagedProductResponseDto> SearchAsync(
    ProductSearchDto search)
    {
    if (search.MinPrice.HasValue &&
        search.MaxPrice.HasValue &&
        search.MinPrice > search.MaxPrice)
    {
        throw new ArgumentException(
            "Minimum price cannot exceed maximum price.");
    }

    var (products, totalCount) =
        await _productRepository.SearchAsync(search);

    var pageNumber = Math.Max(1, search.PageNumber);
    var pageSize = Math.Clamp(search.PageSize, 1, 50);

    return new PagedProductResponseDto
    {
        Products = products.Select(p => new ProductResponseDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Price = p.Price,
            StockQuantity = p.StockQuantity,
            CategoryId = p.CategoryId,
            CategoryName = p.Category.Name,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt
        }),
        PageNumber = pageNumber,
        PageSize = pageSize,
        TotalCount = totalCount,
        TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
    };
    }
}