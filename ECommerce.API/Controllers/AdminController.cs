using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    [HttpGet("welcome")]
    public IActionResult Dashboard()
    {
        return Ok(new
        {
            Message = "Welcome to Admin Dashboard"
        });
    }
}