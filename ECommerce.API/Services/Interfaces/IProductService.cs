using ECommerce.API.DTOs.Products;

namespace ECommerce.API.Services.Interfaces;

public interface IProductService
{
    Task<List<ProductResponseDto>> GetAllAsync();

    Task<ProductResponseDto?> GetByIdAsync(int id);

    Task<List<ProductResponseDto>> GetByCategoryIdAsync(int categoryId);

    Task<ProductResponseDto> CreateAsync(CreateProductDto dto);

    Task<ProductResponseDto?> UpdateAsync(
        int id, UpdateProductDto dto);

    Task<bool> DeleteAsync(int id);

    Task<PagedProductResponseDto> SearchAsync(ProductSearchDto search);
}