using ECommerce.API.Enums;

namespace ECommerce.API.Models;

public class Order
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public decimal TotalAmount { get; set; }

    public OrderStatus OrderStatus { get; set; } =
        OrderStatus.Confirmed;

    public string ShippingAddress { get; set; } = string.Empty;

    public ApplicationUser User { get; set; } = null!;

    public ICollection<OrderItem> OrderItems { get; set; } =
        new List<OrderItem>();

    public Payment? Payment { get; set; }
}