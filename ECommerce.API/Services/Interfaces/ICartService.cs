using ECommerce.API.DTOs.Cart;

namespace ECommerce.API.Services.Interfaces;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);
    Task<CartResponseDto> AddItemAsync(int userId, AddCartItemDto dto);
    Task<CartResponseDto> UpdateItemAsync(
        int userId, int itemId, UpdateCartItemDto dto);
    Task<CartResponseDto> RemoveItemAsync(int userId, int itemId);
}