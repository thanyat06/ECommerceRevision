using ECommerce.API.Models;

namespace ECommerce.API.Repositories.Interfaces;

public interface IInventoryRepository
{
    Task<List<Product>> GetInventoryAsync();

    Task<Inventory?> AdjustStockAsync(
        int productId,
        int quantityChange,
        string reason,
        string? adjustedByUserId);
}