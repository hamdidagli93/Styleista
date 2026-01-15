using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface IFavoriteRepository : IGenericRepository<UserFavorite>
    {
        Task<List<UserFavorite>> GetUserFavoritesWithDetailsAsync(Guid userId);
    }
}