using ECommerce.API.Models;

namespace ECommerce.API.Repositories.Interfaces;

public interface ICartRepository
{
    Task<Cart?> GetByUserIdAsync(int userId);
    Task<Cart> CreateAsync(Cart cart);
    Task<CartItem?> GetItemAsync(int cartId, int productId);
    Task<CartItem?> GetItemByIdAsync(int cartId, int itemId);
    Task<CartItem> AddItemAsync(CartItem item);
    Task UpdateItemAsync(CartItem item);
    Task RemoveItemAsync(CartItem item);
    Task SaveChangesAsync();
}