using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public class UserRepository : IUserRepository
{
    private readonly ApplicationDbContext _context;

    public UserRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ApplicationUser?> GetByEmailAsync(string email)
    {
        return await _context.ApplicationUsers
            .FirstOrDefaultAsync(x => x.Email == email);
    }

    public async Task<ApplicationUser?> GetByIdAsync(int id)
    {
        return await _context.ApplicationUsers
            .FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<ApplicationUser> CreateAsync(ApplicationUser user)
    {
        _context.ApplicationUsers.Add(user);

        await _context.SaveChangesAsync();

        return user;
    }
}