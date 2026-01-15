using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface IProductCommentRepository : IGenericRepository<ProductComment>
    {
        Task<List<ProductComment>> GetProductCommentsWithUserAsync(Guid productId, bool onlyApproved = true);
        Task<List<ProductComment>> GetAllCommentsWithDetailsAsync();
        Task<double> GetProductAverageRatingAsync(Guid productId);
    }
}