using ECommerce.API.Models;

namespace ECommerce.API.Repositories.Interfaces;

public interface ICategoryRepository
{
    Task<List<Category>> GetAllAsync();

    Task<Category?> GetByIdAsync(int id);

    Task<Category?> GetByNameAsync(string name);

    Task<Category> CreateAsync(Category category);

    Task UpdateAsync(Category category);

    Task<bool> DeleteAsync(Category category);
}