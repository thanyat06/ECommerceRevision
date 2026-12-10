
using ECommerce.API.DTOs.Cart;
using ECommerce.API.Models;
using ECommerce.API.Repositories.Interfaces;
using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;

    public CartService(
        ICartRepository cartRepository,
        IProductRepository productRepository)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
    }

    public async Task<CartResponseDto> GetCartAsync(int userId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        return MapCart(cart);
    }

    public async Task<CartResponseDto> AddItemAsync(
        int userId,
        AddCartItemDto dto)
    {
        var product = await _productRepository.GetByIdAsync(dto.ProductId);

        if (product is null || !product.IsActive)
            throw new KeyNotFoundException("Product not found.");

        if (product.StockQuantity < dto.Quantity)
            throw new InvalidOperationException("Insufficient stock.");

        var cart = await GetOrCreateCartAsync(userId);

        var existingItem = await _cartRepository.GetItemAsync(
            cart.Id,
            dto.ProductId);

        if (existingItem is not null)
        {
            var newQuantity = existingItem.Quantity + dto.Quantity;

            if (newQuantity > product.StockQuantity)
                throw new InvalidOperationException(
                    "Requested quantity exceeds available stock.");

            existingItem.Quantity = newQuantity;

            await _cartRepository.UpdateItemAsync(existingItem);
        }
        else
        {
            await _cartRepository.AddItemAsync(new CartItem
            {
                CartId = cart.Id,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity
            });
        }

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> UpdateItemAsync(
        int userId,
        int itemId,
        UpdateCartItemDto dto)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = await _cartRepository.GetItemByIdAsync(
            cart.Id,
            itemId);

        if (item is null)
            throw new KeyNotFoundException("Cart item not found.");

        var product = await _productRepository.GetByIdAsync(item.ProductId);

        if (product is null || !product.IsActive)
            throw new KeyNotFoundException("Product not found.");

        if (dto.Quantity > product.StockQuantity)
            throw new InvalidOperationException("Insufficient stock.");

        item.Quantity = dto.Quantity;

        await _cartRepository.UpdateItemAsync(item);

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> RemoveItemAsync(
        int userId,
        int itemId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = await _cartRepository.GetItemByIdAsync(
            cart.Id,
            itemId);

        if (item is null)
            throw new KeyNotFoundException("Cart item not found.");

        await _cartRepository.RemoveItemAsync(item);

        return await GetCartAsync(userId);
    }

    private async Task<Cart> GetOrCreateCartAsync(int userId)
    {
        var cart = await _cartRepository.GetByUserIdAsync(userId);

        if (cart is not null)
            return cart;

        return await _cartRepository.CreateAsync(new Cart
        {
            UserId = userId
        });
    }

    private static CartResponseDto MapCart(Cart cart)
    {
        var items = cart.CartItems.Select(item =>
            new CartItemResponseDto
            {
                CartItemId = item.Id,
                ProductId = item.ProductId,
                ProductName = item.Product.Name,
                UnitPrice = item.Product.Price,
                Quantity = item.Quantity,
                Subtotal = item.Product.Price * item.Quantity,
                AvailableStock = item.Product.StockQuantity
            }).ToList();

        return new CartResponseDto
        {
            CartId = cart.Id,
            Items = items,
            TotalItems = items.Sum(i => i.Quantity),
            TotalAmount = items.Sum(i => i.Subtotal)
        };
    }
}
