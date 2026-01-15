using Styleista.Application.DTOs;

namespace Styleista.Application.Interfaces
{
    public interface IPaymentGateway
    {
        Task<PaymentInitResult> InitiatePaymentAsync(PaymentRequest request);
        Task<PaymentVerifyResult> VerifyPaymentAsync(string token);
    }
}