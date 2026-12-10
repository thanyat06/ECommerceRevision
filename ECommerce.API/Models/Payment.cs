using ECommerce.API.Enums;

namespace ECommerce.API.Models;

public class Payment
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public string PaymentMethod { get; set; } = string.Empty;

    public PaymentStatus PaymentStatus { get; set; } =
        PaymentStatus.Pending;

    public string? TransactionReference { get; set; }

    public DateTime? PaymentDate { get; set; }

    public Order Order { get; set; } = null!;
}