using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface IOrderRepository : IGenericRepository<Order>
    {
        Task<List<Order>> GetOrdersWithDetailsByUserIdAsync(Guid userId);

        Task<Order> GetOrderWithDetailsByIdAsync(Guid orderId);

        Task<List<Order>> GetAllOrdersWithDetailsAsync();
    }
}
