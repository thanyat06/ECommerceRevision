using ECommerce.API.Models;

namespace ECommerce.API.Repositories.Interfaces;

public interface IUserRepository
{
    Task<ApplicationUser?> GetByEmailAsync(string email);

    Task<ApplicationUser?> GetByIdAsync(int id);

    Task<ApplicationUser> CreateAsync(ApplicationUser user);
}