using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IAuthService
    {
        Task<ServiceResponse<bool>> RegisterAsync(RegisterDto registerDto);
        Task<ServiceResponse<TokenDto>> LoginAsync(LoginDto loginDto);
        Task<ServiceResponse<List<UserListDto>>> GetAllUsersAsync();
        Task<ServiceResponse<ProfileDto>> GetProfileAsync(Guid userId);
        Task<ServiceResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordDto dto);
        Task<ServiceResponse<bool>> UpdateProfileAsync(Guid userId, UpdateProfileDto dto);
    }
}