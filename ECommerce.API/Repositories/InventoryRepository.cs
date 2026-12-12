using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public class InventoryRepository : IInventoryRepository
{
    private readonly ApplicationDbContext _context;

    public InventoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

   public async Task<List<Product>> GetInventoryAsync()
    {
        return await _context.Products
            .Include(p => p.Category)
            .OrderBy(p => p.Name)
            .ToListAsync();
    }

    public async Task<Inventory?> AdjustStockAsync(
        int productId,
        int quantityChange,
        string reason,
        string? adjustedByUserId)
    {
        if (quantityChange == 0)
            throw new InvalidOperationException(
                "Stock adjustment cannot be zero.");

        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                System.Data.IsolationLevel.Serializable);

        try
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == productId);

            if (product == null)
                return null;

            int quantityBefore = product.StockQuantity;
            int quantityAfter = quantityBefore + quantityChange;

            if (quantityAfter < 0)
                throw new InvalidOperationException(
                    "Insufficient stock for this adjustment.");

            // Atomic update. The condition prevents negative stock.
            var updatedRows = await _context.Products
                .Where(p => p.Id == productId &&
                            p.StockQuantity == quantityBefore)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(
                        p => p.StockQuantity,
                        quantityAfter));

            if (updatedRows == 0)
                throw new InvalidOperationException(
                    "Stock changed during this operation. Retry.");

            var inventory = new Inventory
            {
                ProductId = productId,
                QuantityBefore = quantityBefore,
                QuantityAfter = quantityAfter,
                QuantityChanged = quantityChange,
                AdjustmentType = "ManualAdjustment",
                Reason = reason,
                AdjustedByUserId = adjustedByUserId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Inventories.Add(inventory);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return inventory;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}