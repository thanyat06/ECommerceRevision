using ECommerce.API.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly IDatabaseConnectionService _service;

    public HealthController(IDatabaseConnectionService service)
    {
        _service = service;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            Status = "API is running"
        });
    }

    [HttpGet("database")]
    public async Task<IActionResult> CheckDatabase()
    {
        bool connected = await _service.CheckConnectionAsync();

        if (!connected)
        {
            return StatusCode(503, new
            {
                Status = "Database connection failed"
            });
        }

        return Ok(new
        {
            Status = "Database connected successfully"
        });
    }
}