
using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using ECommerce.API.DTOs.Products;

namespace ECommerce.API.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Product>> GetAllAsync()
    {
        return await _context.Products
            .Include(p => p.Category)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Product?> GetByIdAsync(int id)
    {
        return await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<List<Product>> GetByCategoryIdAsync(int categoryId)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Where(p => p.CategoryId == categoryId)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Product> CreateAsync(Product product)
    {
        _context.Products.Add(product);

        await _context.SaveChangesAsync();

        // Record initial stock after the product ID is generated.
        if (product.StockQuantity > 0)
        {
            _context.Inventories.Add(new Inventory
            {
                ProductId = product.Id,
                QuantityBefore = 0,
                QuantityAfter = product.StockQuantity,
                QuantityChanged = product.StockQuantity,
                AdjustmentType = "InitialStock",
                Reason = "Initial product stock",
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
        }

        return product;
    }

    public async Task UpdateAsync(Product product)
    {
        _context.Products.Update(product);

        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Product product)
    {
        _context.Products.Remove(product);

        await _context.SaveChangesAsync();
    }

    public async Task<(IEnumerable<Product> Products, int TotalCount)>
        SearchAsync(ProductSearchDto search)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search.SearchTerm))
        {
            var term = search.SearchTerm.Trim();

            query = query.Where(p =>
                p.Name.Contains(term) ||
                (p.Description != null && p.Description.Contains(term)));
        }

        if (search.CategoryId.HasValue)
        {
            query = query.Where(p =>
                p.CategoryId == search.CategoryId.Value);
        }

        if (search.MinPrice.HasValue)
        {
            query = query.Where(p =>
                p.Price >= search.MinPrice.Value);
        }

        if (search.MaxPrice.HasValue)
        {
            query = query.Where(p =>
                p.Price <= search.MaxPrice.Value);
        }

        var totalCount = await query.CountAsync();

        var sortBy = (search.SortBy ?? "name").ToLower();
        var sortOrder = (search.SortOrder ?? "asc").ToLower();

        query = sortBy switch
        {
            "price" => sortOrder == "desc"
                ? query.OrderByDescending(p => p.Price)
                : query.OrderBy(p => p.Price),

            "createdat" => sortOrder == "desc"
                ? query.OrderByDescending(p => p.CreatedAt)
                : query.OrderBy(p => p.CreatedAt),

            _ => sortOrder == "desc"
                ? query.OrderByDescending(p => p.Name)
                : query.OrderBy(p => p.Name)
        };

        var pageNumber = Math.Max(1, search.PageNumber);
        var pageSize = Math.Clamp(search.PageSize, 1, 50);

        var products = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (products, totalCount);
    }
}
