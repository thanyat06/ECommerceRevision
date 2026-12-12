using ECommerce.API.DTOs.Inventory;

namespace ECommerce.API.Services.Interfaces;

public interface IInventoryService
{
    Task<List<InventoryResponseDto>> GetInventoryAsync();

    Task<bool> AdjustStockAsync(
        int productId,
        StockAdjustmentDto dto,
        string? adjustedByUserId);
}