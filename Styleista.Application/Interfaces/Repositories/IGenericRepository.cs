using Styleista.Domain.Common;
using System.Linq.Expressions;

namespace Styleista.Application.Interfaces.Repositories
{

    public interface IGenericRepository<T> where T : BaseEntity
    {
        Task<List<T>> GetAllAsync();
        Task<T> GetByIdAsync(Guid id);
        Task<List<T>> FindAsync(Expression<Func<T, bool>> predicate);

        Task AddAsync(T entity);
        Task UpdateAsync(T entity);
        Task DeleteAsync(Guid id);

        Task<int> SaveChangesAsync();
    }
}