using ECommerce.API.DTOs.Inventory;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class InventoryService : IInventoryService
{
    private readonly IInventoryRepository _repository;

    public InventoryService(IInventoryRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<InventoryResponseDto>> GetInventoryAsync()
    {
        var products = await _repository.GetInventoryAsync();

        return products.Select(p => new InventoryResponseDto
        {
            ProductId = p.Id,
            ProductName = p.Name,
            CategoryName = p.Category.Name,
            Price = p.Price,
            StockQuantity = p.StockQuantity,
            ReorderLevel = p.ReorderLevel,
            IsLowStock = p.StockQuantity <= p.ReorderLevel
        }).ToList();
    }

    public async Task<bool> AdjustStockAsync(
        int productId,
        StockAdjustmentDto dto,
        string? adjustedByUserId)
    {
        if (dto.QuantityChange == 0)
            throw new ArgumentException(
                "Quantity change cannot be zero.");

        if (string.IsNullOrWhiteSpace(dto.Reason))
            throw new ArgumentException("Reason is required.");

        var result = await _repository.AdjustStockAsync(
            productId,
            dto.QuantityChange,
            dto.Reason.Trim(),
            adjustedByUserId);

        return result != null;
    }
}