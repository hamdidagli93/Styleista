using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IColorService
    {
        Task<ServiceResponse<List<ColorDto>>> GetAllColorsAsync();
        Task<ServiceResponse<Guid>> CreateColorAsync(CreateColorDto request);
        Task<ServiceResponse<bool>> UpdateColorAsync(UpdateColorDto request);
        Task<ServiceResponse<bool>> DeleteColorAsync(Guid id);
    }
}
