using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs.Inventory;

public class StockAdjustmentDto
{
    [Required]
    [Range(-100000, 100000)]
    [NotZero]
    public int QuantityChange { get; set; }

    [Required]
    [StringLength(250, MinimumLength = 3)]
    public string Reason { get; set; } = string.Empty;
}

public class NotZeroAttribute : ValidationAttribute
{
    public override bool IsValid(object? value)
    {
        return value is int quantity && quantity != 0;
    }

    public override string FormatErrorMessage(string name)
    {
        return $"{name} cannot be zero.";
    }
}