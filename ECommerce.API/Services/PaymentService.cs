using ECommerce.API.Services.Interfaces;

namespace ECommerce.API.Services;

public class PaymentService : IPaymentService
{
    public Task<PaymentResult> ProcessPaymentAsync(
        decimal amount,
        string paymentMethod)
    {
        if (amount <= 0)
        {
            return Task.FromResult(new PaymentResult
            {
                IsSuccessful = false,
                Message = "Invalid payment amount."
            });
        }

        if (paymentMethod == "CashOnDelivery")
        {
            return Task.FromResult(new PaymentResult
            {
                IsSuccessful = true,
                TransactionReference = null,
                Message = "Cash on delivery selected."
            });
        }

        if (paymentMethod is not ("UPI" or "Card"))
        {
            return Task.FromResult(new PaymentResult
            {
                IsSuccessful = false,
                Message = "Unsupported payment method."
            });
        }

        // Simulation only. No real money is transferred.
        return Task.FromResult(new PaymentResult
        {
            IsSuccessful = true,
            TransactionReference = Guid.NewGuid().ToString("N"),
            Message = "Simulated payment successful."
        });
    }
}