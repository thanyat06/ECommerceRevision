namespace ECommerce.API.Models;

public class Inventory
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public int QuantityBefore { get; set; }

    public int QuantityAfter { get; set; }

    // Positive = stock added; negative = stock removed.
    public int QuantityChanged { get; set; }

    // InitialStock, ManualAdjustment, Sale, Cancellation
    public string AdjustmentType { get; set; } = string.Empty;

    public string Reason { get; set; } = string.Empty;

    public string? AdjustedByUserId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Product Product { get; set; } = null!;
}