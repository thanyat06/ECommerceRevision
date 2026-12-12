using ECommerce.API.DTOs.Dashboard;

namespace ECommerce.API.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardResponseDto> GetDashboardAsync();
}