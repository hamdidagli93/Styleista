using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<ServiceResponse<PaymentResultDto>> InitiatePaymentAsync(Guid userId, InitiatePaymentDto dto);
        Task<ServiceResponse<PaymentCompleteResultDto>> CompletePaymentAsync(string token);
    }
}
