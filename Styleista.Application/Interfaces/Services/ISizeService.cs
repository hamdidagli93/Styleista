using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface ISizeService
    {
        Task<ServiceResponse<List<SizeDto>>> GetAllSizesAsync();
        Task<ServiceResponse<Guid>> CreateSizeAsync(CreateSizeDto request);
        Task<ServiceResponse<bool>> UpdateSizeAsync(UpdateSizeDto request);
        Task<ServiceResponse<bool>> DeleteSizeAsync(Guid id);
    }
}
