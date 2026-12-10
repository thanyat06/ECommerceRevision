using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs.Orders;

public class CheckoutDto
{
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string AddressLine1 { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? AddressLine2 { get; set; }

    [Required]
    [MaxLength(60)]
    public string City { get; set; } = string.Empty;

    [Required]
    [MaxLength(60)]
    public string State { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{6}$")]
    public string PostalCode { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(UPI|Card|CashOnDelivery)$")]
    public string PaymentMethod { get; set; } = string.Empty;
}