using Microsoft.EntityFrameworkCore;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;

namespace Styleista.Infrastructure.Repositories
{
    public class FavoriteRepository : GenericRepository<UserFavorite>, IFavoriteRepository
    {
        private readonly StyleistaDbContext _context;

        public FavoriteRepository(StyleistaDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<UserFavorite>> GetUserFavoritesWithDetailsAsync(Guid userId)
        {
            return await _context.Set<UserFavorite>()
                .Where(f => f.UserId == userId && !f.IsDeleted)
                .Include(f => f.Product)
                    .ThenInclude(p => p.Category)
                .Include(f => f.Product)
                    .ThenInclude(p => p.ProductImages)
                .ToListAsync();
        }
    }
}
