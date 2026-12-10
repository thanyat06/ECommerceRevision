namespace ECommerce.API.Models;

public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    // Snapshot values preserve the price and name at purchase time.
    public string ProductName { get; set; } = string.Empty;

    public decimal UnitPrice { get; set; }

    public int Quantity { get; set; }

    public decimal Subtotal => UnitPrice * Quantity;

    public Order Order { get; set; } = null!;

    public Product Product { get; set; } = null!;
}