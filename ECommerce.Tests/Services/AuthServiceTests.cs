using ECommerce.API.Configuration;
using ECommerce.API.DTOs.Auth;
using ECommerce.API.Enums;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services;

using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

using Moq;
using Xunit;

namespace ECommerce.Tests.Services;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository> _repository;
    private readonly IPasswordHasher<ApplicationUser> _hasher;
    private readonly AuthService _service;
    private readonly JwtOptions _jwtOptions;

    public AuthServiceTests()
    {
        _repository = new Mock<IUserRepository>();

        _hasher = new PasswordHasher<ApplicationUser>();

        _jwtOptions = new JwtOptions
        {
            Key = "ECommerceRevision_Secret_Key_2026_Secure",
            Issuer = "ECommerceRevision",
            Audience = "ECommerceRevisionUsers",
            ExpiryMinutes = 60
        };

        _service = new AuthService(
            _repository.Object,
            _hasher,
            Options.Create(_jwtOptions));
    }

    [Fact]
    public async Task RegisterAsync_CreatesCustomer()
    {
        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync((ApplicationUser?)null);

        _repository.Setup(x => x.CreateAsync(
            It.IsAny<ApplicationUser>()))
            .ReturnsAsync((ApplicationUser user) =>
            {
                user.Id = 1;
                return user;
            });

        var dto = new RegisterDto
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            Password = "Password@123"
        };

        var result = await _service.RegisterAsync(dto);

        Assert.Equal(1, result.UserId);
        Assert.Equal("Customer", result.Role);
        Assert.NotEmpty(result.Token);
    }

    [Fact]
    public async Task RegisterAsync_StoresHashedPassword()
    {
        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync((ApplicationUser?)null);

        _repository.Setup(x => x.CreateAsync(
            It.IsAny<ApplicationUser>()))
            .ReturnsAsync((ApplicationUser user) =>
            {
                user.Id = 1;
                return user;
            });

        var dto = new RegisterDto
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            Password = "Password@123"
        };

        await _service.RegisterAsync(dto);

        _repository.Verify(x => x.CreateAsync(
            It.Is<ApplicationUser>(user =>
                user.PasswordHash != "Password@123" &&
                !string.IsNullOrWhiteSpace(user.PasswordHash))),
            Times.Once);
    }

    [Fact]
    public async Task RegisterAsync_ThrowsException_WhenEmailExists()
    {
        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync(new ApplicationUser
            {
                Id = 1,
                Email = "test@gmail.com"
            });

        var dto = new RegisterDto
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            Password = "Password@123"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.RegisterAsync(dto));
    }

    [Fact]
    public async Task LoginAsync_ReturnsToken_WhenCredentialsValid()
    {
        var user = new ApplicationUser
        {
            Id = 1,
            FullName = "Test User",
            Email = "test@gmail.com",
            Role = UserRole.Customer,
            IsActive = true
        };

        user.PasswordHash = _hasher.HashPassword(
            user,
            "Password@123");

        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync(user);

        var dto = new LoginDto
        {
            Email = "test@gmail.com",
            Password = "Password@123"
        };

        var result = await _service.LoginAsync(dto);

        Assert.NotEmpty(result.Token);
        Assert.Equal("Customer", result.Role);
    }

    [Fact]
    public async Task LoginAsync_ThrowsException_WhenPasswordInvalid()
    {
        var user = new ApplicationUser
        {
            Id = 1,
            Email = "test@gmail.com",
            IsActive = true
        };

        user.PasswordHash = _hasher.HashPassword(
            user,
            "CorrectPassword@123");

        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync(user);

        var dto = new LoginDto
        {
            Email = "test@gmail.com",
            Password = "WrongPassword"
        };

        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            () => _service.LoginAsync(dto));
    }

    [Fact]
    public async Task LoginAsync_ThrowsException_WhenUserNotFound()
    {
        _repository.Setup(x => x.GetByEmailAsync("missing@gmail.com"))
            .ReturnsAsync((ApplicationUser?)null);

        var dto = new LoginDto
        {
            Email = "missing@gmail.com",
            Password = "Password@123"
        };

        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            () => _service.LoginAsync(dto));
    }

    [Fact]
    public async Task LoginAsync_ThrowsException_WhenUserInactive()
    {
        var user = new ApplicationUser
        {
            Id = 1,
            Email = "test@gmail.com",
            IsActive = false
        };

        user.PasswordHash = _hasher.HashPassword(
            user,
            "Password@123");

        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync(user);

        var dto = new LoginDto
        {
            Email = "test@gmail.com",
            Password = "Password@123"
        };

        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            () => _service.LoginAsync(dto));
    }

    [Fact]
    public async Task LoginAsync_GeneratesValidJwt()
    {
        var user = new ApplicationUser
        {
            Id = 1,
            FullName = "Test User",
            Email = "test@gmail.com",
            Role = UserRole.Admin,
            IsActive = true
        };

        user.PasswordHash = _hasher.HashPassword(
            user,
            "Password@123");

        _repository.Setup(x => x.GetByEmailAsync("test@gmail.com"))
            .ReturnsAsync(user);

        var result = await _service.LoginAsync(new LoginDto
        {
            Email = "test@gmail.com",
            Password = "Password@123"
        });

        var handler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler();

        var token = handler.ReadJwtToken(result.Token);

        Assert.Equal(_jwtOptions.Issuer, token.Issuer);
        Assert.Contains(_jwtOptions.Audience, token.Audiences);
        Assert.True(token.ValidTo > DateTime.UtcNow);
    }
}