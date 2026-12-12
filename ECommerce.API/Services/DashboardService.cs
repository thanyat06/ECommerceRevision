using ECommerce.API.DTOs.Dashboard;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class DashboardService : IDashboardService
{
    private readonly IDashboardRepository _repository;

    public DashboardService(IDashboardRepository repository)
    {
        _repository = repository;
    }

    public Task<DashboardResponseDto> GetDashboardAsync()
    {
        return _repository.GetDashboardAsync();
    }
}