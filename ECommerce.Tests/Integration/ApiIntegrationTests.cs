
using System.Net;
using ECommerce.Tests.Infrastructure;

namespace ECommerce.Tests.Integration;

public class ApiIntegrationTests
{
    [Fact]
    public async Task HealthEndpoint_ReturnsSuccess()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        var response = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task AdminDashboard_WithoutAuthentication_ReturnsUnauthorized()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        var response = await client.GetAsync(
            "/api/admin/dashboard");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task AdminDashboard_CustomerRole_ReturnsForbidden()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        client.DefaultRequestHeaders.Add(
            "X-Test-Role", "Customer");

        var response = await client.GetAsync(
            "/api/admin/dashboard");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    public async Task Inventory_CustomerRole_ReturnsForbidden()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        client.DefaultRequestHeaders.Add(
            "X-Test-Role", "Customer");

        var response = await client.GetAsync(
            "/api/inventory");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    public async Task Inventory_WithoutAuthentication_ReturnsUnauthorized()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        var response = await client.GetAsync("/api/inventory");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    // Admin Inventory Access
    [Fact]
    public async Task Inventory_AdminRole_ReturnsSuccess()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        client.DefaultRequestHeaders.Add(
            "X-Test-Role", "Admin");

        var response = await client.GetAsync("/api/inventory");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    // Admin Dashboard Access
    [Fact]
    public async Task Dashboard_AdminRole_ReturnsSuccess()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        client.DefaultRequestHeaders.Add(
            "X-Test-Role", "Admin");

        var response = await client.GetAsync(
            "/api/admin/dashboard");

        var responseBody =
            await response.Content.ReadAsStringAsync();

        Assert.True(
            response.StatusCode == HttpStatusCode.OK,
            $"Expected OK but received {response.StatusCode}. Response: {responseBody}");
    }

    // CORS Integration Test
    [Fact]
    public async Task Cors_AllowedAngularOrigin_ReturnsAllowOriginHeader()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await factory.InitializeDatabaseAsync();

        using var request = new HttpRequestMessage(
            HttpMethod.Options,
            "/api/inventory");

        request.Headers.Add(
            "Origin", "http://localhost:4200");

        request.Headers.Add(
            "Access-Control-Request-Method", "GET");

        var response = await client.SendAsync(request);

        Assert.True(
            response.Headers.TryGetValues(
                "Access-Control-Allow-Origin",
                out var origins));

        Assert.Contains(
            "http://localhost:4200",
            origins);
    }
}
