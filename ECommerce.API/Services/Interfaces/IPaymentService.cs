namespace ECommerce.API.Services.Interfaces;

public interface IPaymentService
{
    Task<PaymentResult> ProcessPaymentAsync(
        decimal amount,
        string paymentMethod);
}

public class PaymentResult
{
    public bool IsSuccessful { get; set; }

    public string? TransactionReference { get; set; }

    public string Message { get; set; } = string.Empty;
}