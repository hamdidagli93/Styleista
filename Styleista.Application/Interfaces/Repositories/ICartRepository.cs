using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface ICartRepository : IGenericRepository<Cart>
    {
        Task<Cart> GetCartWithDetailsByUserIdAsync(Guid userId);
    }
}
