using ECommerce.API.Data;
using ECommerce.API.Repositories.Interfaces;

namespace ECommerce.API.Repositories;

public class DatabaseConnectionRepository
    : IDatabaseConnectionRepository
{
    private readonly ApplicationDbContext _context;

    public DatabaseConnectionRepository(
        ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> CanConnectAsync()
    {
        return await _context.Database.CanConnectAsync();
    }
}