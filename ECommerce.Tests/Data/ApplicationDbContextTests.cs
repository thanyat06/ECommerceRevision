using ECommerce.API.Data;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Tests.Data;

public class ApplicationDbContextTests
{
    [Fact]
    public void ApplicationDbContext_ShouldBeCreated()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase("ECommerceTestDb")
            .Options;

        using var context = new ApplicationDbContext(options);

        Assert.NotNull(context);
    }
}