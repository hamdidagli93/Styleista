using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IAddressService
    {
        Task<ServiceResponse<List<AddressDto>>> GetUserAddressesAsync(Guid userId);
        Task<ServiceResponse<AddressDto>> GetByIdAsync(Guid userId, Guid addressId);
        Task<ServiceResponse<AddressDto>> CreateAsync(Guid userId, CreateAddressDto dto);
        Task<ServiceResponse<bool>> UpdateAsync(Guid userId, Guid addressId, UpdateAddressDto dto);
        Task<ServiceResponse<bool>> DeleteAsync(Guid userId, Guid addressId);
    }
}