using ECommerce.API.Enums;
using ECommerce.API.Models;

using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Data;

public static class SeedAdmin
{
    public static async Task InitializeAsync(
        IServiceProvider services,
        IConfiguration configuration)
    {
        using var scope = services.CreateScope();

        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var hasher = scope.ServiceProvider
            .GetRequiredService<IPasswordHasher<ApplicationUser>>();

        await context.Database.MigrateAsync();

        var email = configuration["AdminSeed:Email"];

        var password = configuration["AdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        email = email.Trim().ToLowerInvariant();

        var existingUser = await context.ApplicationUsers
            .FirstOrDefaultAsync(x => x.Email == email);

        if (existingUser != null)
        {
            return;
        }

        var admin = new ApplicationUser
        {
            FullName = "System Admin",
            Email = email,
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        admin.PasswordHash = hasher.HashPassword(
            admin,
            password);

        context.ApplicationUsers.Add(admin);

        await context.SaveChangesAsync();
    }
}