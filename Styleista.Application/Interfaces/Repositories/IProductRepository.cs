using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface IProductRepository : IGenericRepository<Product>
    {
        Task<List<Product>> GetAllProductsWithDetailsAsync();
        Task<Product> GetProductByIdWithDetailsAsync(Guid id);
    }
}
