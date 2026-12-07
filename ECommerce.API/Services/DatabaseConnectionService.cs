using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class DatabaseConnectionService
    : IDatabaseConnectionService
{
    private readonly IDatabaseConnectionRepository _repository;

    public DatabaseConnectionService(
        IDatabaseConnectionRepository repository)
    {
        _repository = repository;
    }

    public async Task<bool> CheckConnectionAsync()
    {
        return await _repository.CanConnectAsync();
    }
}