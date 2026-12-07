namespace ECommerce.API.Services.Interfaces;

public interface IDatabaseConnectionService
{
    Task<bool> CheckConnectionAsync();
}