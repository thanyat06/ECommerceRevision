namespace ECommerce.API.Repositories.Interfaces;

public interface IDatabaseConnectionRepository
{
    Task<bool> CanConnectAsync();
}