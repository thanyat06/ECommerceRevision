
using System.Security.Claims;
using System.Text;

using ECommerce.API.Configuration;
using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Middleware;
using ECommerce.API.Repositories;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using ECommerce.API.Services.Interfaces;
using ECommerce.API.HealthChecks;

using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Controllers
builder.Services.AddControllers();

// OpenAPI
builder.Services.AddOpenApi();

// Database Configuration
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// Day 1 - Database Connection Repository
builder.Services.AddScoped<
    IDatabaseConnectionRepository,
    DatabaseConnectionRepository>();

// Day 1 - Database Connection Service
builder.Services.AddScoped<
    IDatabaseConnectionService,
    DatabaseConnectionService>();

// Day 2 - Category Repository
builder.Services.AddScoped<
    ICategoryRepository,
    CategoryRepository>();

// Day 2 - Product Repository
builder.Services.AddScoped<
    IProductRepository,
    ProductRepository>();

// Day 2 - Category Service
builder.Services.AddScoped<
    ICategoryService,
    CategoryService>();

// Day 2 - Product Service
builder.Services.AddScoped<
    IProductService,
    ProductService>();

// Day 4 - Cart
builder.Services.AddScoped<ICartRepository, CartRepository>();
builder.Services.AddScoped<ICartService, CartService>();

// Day 5 - Orders and Payments
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();

// Day 6 - Inventory and Dashboard
builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();

builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Health Checks
builder.Services.AddHealthChecks()
    .AddCheck<DatabaseHealthCheck>("database");

// JWT Configuration
builder.Services.Configure<JwtOptions>(
    builder.Configuration.GetSection("Jwt"));

// Authentication Repository and Service
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();

// Password Hashing
builder.Services.AddScoped<
    IPasswordHasher<ApplicationUser>,
    PasswordHasher<ApplicationUser>>();

// JWT Authentication
var jwtOptions = builder.Configuration
    .GetSection("Jwt")
    .Get<JwtOptions>()!;

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtOptions.Key)),

            RoleClaimType = ClaimTypes.Role,
            NameClaimType = ClaimTypes.Name,

            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// Logging
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

var app = builder.Build();

// Seed Admin User
// Skip startup seeding during integration tests.
if (!app.Environment.IsEnvironment("Testing"))
{
    await SeedAdmin.InitializeAsync(
        app.Services,
        app.Configuration);
}

// OpenAPI and Scalar - Development Only
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

// Middleware Pipeline

// 1. Global Exception Handling
app.UseMiddleware<GlobalExceptionMiddleware>();

app.UseMiddleware<SecurityHeadersMiddleware>();

// 2. Request Logging
app.UseMiddleware<RequestLoggingMiddleware>();

// 3. HSTS - Production
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

// 4. HTTPS Redirection
app.UseHttpsRedirection();

// 5. CORS
app.UseCors("AngularClient");

// 6. Authentication
app.UseAuthentication();

// 7. Authorization
app.UseAuthorization();

// 8. Health Check Endpoint
app.MapHealthChecks("/health");

// 9. Controller Mapping
app.MapControllers();

app.Run();

// Makes Program accessible to WebApplicationFactory.
public partial class Program
{
}
