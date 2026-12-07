using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using Moq;

namespace ECommerce.Tests.Services;

public class DatabaseConnectionServiceTests
{
    private readonly Mock<IDatabaseConnectionRepository> _repository;
    private readonly DatabaseConnectionService _service;

    public DatabaseConnectionServiceTests()
    {
        _repository = new Mock<IDatabaseConnectionRepository>();

        _service = new DatabaseConnectionService(
            _repository.Object);
    }

    [Fact]
    public async Task CheckConnectionAsync_ReturnsTrue_WhenConnected()
    {
        _repository
            .Setup(x => x.CanConnectAsync())
            .ReturnsAsync(true);

        var result = await _service.CheckConnectionAsync();

        Assert.True(result);
    }

    [Fact]
    public async Task CheckConnectionAsync_ReturnsFalse_WhenDisconnected()
    {
        _repository
            .Setup(x => x.CanConnectAsync())
            .ReturnsAsync(false);

        var result = await _service.CheckConnectionAsync();

        Assert.False(result);
    }

    [Fact]
    public async Task CheckConnectionAsync_CallsRepositoryOnce()
    {
        _repository
            .Setup(x => x.CanConnectAsync())
            .ReturnsAsync(true);

        await _service.CheckConnectionAsync();

        _repository.Verify(
            x => x.CanConnectAsync(),
            Times.Once);
    }
}