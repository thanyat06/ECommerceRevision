using ECommerce.API.DTOs.Dashboard;

namespace ECommerce.API.Repositories.Interfaces;

public interface IDashboardRepository
{
    Task<DashboardResponseDto> GetDashboardAsync();
}