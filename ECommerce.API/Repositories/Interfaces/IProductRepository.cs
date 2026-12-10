using ECommerce.API.Models;
using ECommerce.API.DTOs.Products;

namespace ECommerce.API.Repositories.Interfaces;

public interface IProductRepository
{
    Task<List<Product>> GetAllAsync();

    Task<Product?> GetByIdAsync(int id);

    Task<List<Product>> GetByCategoryIdAsync(int categoryId);

    Task<Product> CreateAsync(Product product);

    Task UpdateAsync(Product product);

    Task DeleteAsync(Product product);

    Task<(IEnumerable<Product> Products, int TotalCount)>
    SearchAsync(ProductSearchDto search);
}