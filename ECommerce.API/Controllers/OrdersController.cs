using System.Security.Claims;
using ECommerce.API.DTOs.Orders;
using ECommerce.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    private int UserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("checkout")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Checkout(CheckoutDto dto)
    {
        try
        {
            var result = await _orderService.CheckoutAsync(UserId, dto);
            return CreatedAtAction(
                nameof(GetOrder),
                new { orderId = result.OrderId },
                result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> GetMyOrders()
    {
        return Ok(await _orderService.GetMyOrdersAsync(UserId));
    }

    [HttpGet("{orderId:int}")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> GetOrder(int orderId)
    {
        try
        {
            return Ok(await _orderService.GetMyOrderAsync(
                UserId, orderId));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpPut("{orderId:int}/cancel")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> CancelOrder(int orderId)
    {
        try
        {
            await _orderService.CancelOrderAsync(UserId, orderId);
            return Ok(new { message = "Order cancelled successfully." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{orderId:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(
        int orderId, UpdateOrderStatusDto dto)
    {
        try
        {
            await _orderService.UpdateStatusAsync(
                orderId, dto.Status);

            return Ok(new { message = "Order status updated." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}