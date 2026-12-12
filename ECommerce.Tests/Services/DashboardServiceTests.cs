using ECommerce.API.DTOs.Dashboard;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.Services;

public class DashboardServiceTests
{
    [Fact]
    public async Task GetDashboardAsync_ReturnsDashboardData()
    {
        var expected = new DashboardResponseDto
        {
            TotalProducts = 20,
            TotalUsers = 10,
            TotalOrders = 15,
            TotalRevenue = 75000,
            LowStockProducts = 3,
            PendingOrders = 4
        };

        var repository = new Mock<IDashboardRepository>();

        repository
            .Setup(r => r.GetDashboardAsync())
            .ReturnsAsync(expected);

        var service = new DashboardService(repository.Object);

        var result = await service.GetDashboardAsync();

        Assert.Equal(20, result.TotalProducts);
        Assert.Equal(10, result.TotalUsers);
        Assert.Equal(15, result.TotalOrders);
        Assert.Equal(75000, result.TotalRevenue);
        Assert.Equal(3, result.LowStockProducts);
        Assert.Equal(4, result.PendingOrders);
    }
}