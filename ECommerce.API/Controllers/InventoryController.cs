using System.Security.Claims;
using ECommerce.API.DTOs.Inventory;
using ECommerce.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/inventory")]
[Authorize(Roles = "Admin")]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;

    public InventoryController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpGet]
    public async Task<IActionResult> GetInventory()
    {
        var inventory = await _inventoryService.GetInventoryAsync();
        return Ok(inventory);
    }

    [HttpPut("{productId:int}/adjust")]
    public async Task<IActionResult> AdjustStock(
        int productId,
        StockAdjustmentDto dto)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        try
        {
            var result = await _inventoryService.AdjustStockAsync(
                productId,
                dto,
                userId);

            if (!result)
                return NotFound(new { message = "Product not found." });

            return Ok(new
            {
                message = "Stock updated successfully."
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }
}