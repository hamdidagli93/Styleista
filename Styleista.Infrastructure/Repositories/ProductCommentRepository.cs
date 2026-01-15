using Microsoft.EntityFrameworkCore;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;

namespace Styleista.Infrastructure.Repositories
{
    public class ProductCommentRepository : GenericRepository<ProductComment>, IProductCommentRepository
    {
        private readonly StyleistaDbContext _context;

        public ProductCommentRepository(StyleistaDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<ProductComment>> GetProductCommentsWithUserAsync(Guid productId, bool onlyApproved = true)
        {
            var query = _context.Set<ProductComment>()
                .Where(c => c.ProductId == productId && !c.IsDeleted);

            if (onlyApproved)
            {
                query = query.Where(c => c.IsApproved);
            }

            return await query
                .Include(c => c.AppUser)
                .OrderByDescending(c => c.CreatedDate)
                .ToListAsync();
        }

        public async Task<List<ProductComment>> GetAllCommentsWithDetailsAsync()
        {
            return await _context.Set<ProductComment>()
                .Where(c => !c.IsDeleted)
                .Include(c => c.AppUser)
                .Include(c => c.Product)
                .OrderByDescending(c => c.CreatedDate)
                .ToListAsync();
        }

        public async Task<double> GetProductAverageRatingAsync(Guid productId)
        {
            var ratings = await _context.Set<ProductComment>()
                .Where(c => c.ProductId == productId && !c.IsDeleted && c.IsApproved)
                .Select(c => c.StarRating)
                .ToListAsync();

            if (!ratings.Any()) return 0;

            return ratings.Average();
        }
    }
}