
using ECommerce.API.Data;
using ECommerce.API.Repositories;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;
using ECommerce.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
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

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("Angular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Development Configuration
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

// Middleware
app.UseHttpsRedirection();

app.UseCors("Angular");

// Controller Mapping
app.MapControllers();

app.Run();
