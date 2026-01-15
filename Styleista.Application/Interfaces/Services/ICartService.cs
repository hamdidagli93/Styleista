using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface ICartService
    {
        Task<ServiceResponse<bool>> AddToCartAsync(Guid userId, AddToCartDto addToCartDto);
        Task<ServiceResponse<CartDto>> GetCartByUserIdAsync(Guid userId);
        Task<ServiceResponse<bool>> RemoveFromCartAsync(Guid userId, Guid cartItemId);
        Task<ServiceResponse<bool>> UpdateQuantityAsync(Guid userId, Guid cartItemId, int quantity);
        Task<ServiceResponse<bool>> ClearCartAsync(Guid userId);
    }
}