using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IFavoriteService
    {
        Task<ServiceResponse<List<FavoriteDto>>> GetUserFavoritesAsync(Guid userId);
        Task<ServiceResponse<bool>> AddToFavoritesAsync(Guid userId, Guid productId);
        Task<ServiceResponse<bool>> RemoveFromFavoritesAsync(Guid userId, Guid productId);
        Task<ServiceResponse<bool>> IsFavoriteAsync(Guid userId, Guid productId);
        Task<ServiceResponse<List<Guid>>> GetUserFavoriteProductIdsAsync(Guid userId);
    }
}
