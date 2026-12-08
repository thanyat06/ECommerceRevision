using ECommerce.API.DTOs.Categories;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _repository;

    public CategoryService(ICategoryRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<CategoryResponseDto>> GetAllAsync()
    {
        var categories = await _repository.GetAllAsync();

        return categories.Select(MapToDto).ToList();
    }

    public async Task<CategoryResponseDto?> GetByIdAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid category ID.");

        var category = await _repository.GetByIdAsync(id);

        return category == null ? null : MapToDto(category);
    }

    public async Task<CategoryResponseDto> CreateAsync(
        CreateCategoryDto dto)
    {
        var name = dto.Name.Trim();

        if (string.IsNullOrWhiteSpace(name) || name.Length < 2)
            throw new ArgumentException("Category name must contain at least 2 characters.");

        if (await _repository.GetByNameAsync(name) != null)
            throw new InvalidOperationException("Category already exists.");

        var category = new Category
        {
            Name = name,
            Description = dto.Description?.Trim()
        };

        var created = await _repository.CreateAsync(category);

        return MapToDto(created);
    }

    public async Task<CategoryResponseDto?> UpdateAsync(
        int id, UpdateCategoryDto dto)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid category ID.");

        var category = await _repository.GetByIdAsync(id);

        if (category == null)
            return null;

        var name = dto.Name.Trim();

        if (string.IsNullOrWhiteSpace(name) || name.Length < 2)
            throw new ArgumentException("Invalid category name.");

        var existing = await _repository.GetByNameAsync(name);

        if (existing != null && existing.Id != id)
            throw new InvalidOperationException("Category name already exists.");

        category.Name = name;
        category.Description = dto.Description?.Trim();
        category.IsActive = dto.IsActive;

        await _repository.UpdateAsync(category);

        return MapToDto(category);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid category ID.");

        var category = await _repository.GetByIdAsync(id);

        if (category == null)
            return false;

        if (category.Products.Any())
            throw new InvalidOperationException(
                "Cannot delete a category containing products.");

        return await _repository.DeleteAsync(category);
    }

    private static CategoryResponseDto MapToDto(Category category)
    {
        return new CategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt,
            ProductCount = category.Products.Count
        };
    }
}