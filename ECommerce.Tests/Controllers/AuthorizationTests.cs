using System.Reflection;

using ECommerce.API.Controllers;

using Microsoft.AspNetCore.Authorization;

using Xunit;

namespace ECommerce.Tests.Controllers;

public class AuthorizationTests
{
    [Fact]
    public void AdminController_RequiresAdminRole()
    {
        var attribute = typeof(AdminController)
            .GetCustomAttribute<AuthorizeAttribute>();

        Assert.NotNull(attribute);
        Assert.Equal("Admin", attribute!.Roles);
    }

    [Fact]
    public void CustomerController_RequiresCustomerRole()
    {
        var attribute = typeof(CustomerController)
            .GetCustomAttribute<AuthorizeAttribute>();

        Assert.NotNull(attribute);
        Assert.Equal("Customer", attribute!.Roles);
    }

    [Fact]
    public void AuthController_MeRequiresAuthentication()
    {
        var method = typeof(AuthController)
            .GetMethod("Me");

        var attribute = method!
            .GetCustomAttribute<AuthorizeAttribute>();

        Assert.NotNull(attribute);
    }
}