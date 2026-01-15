using Microsoft.EntityFrameworkCore;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;

namespace Styleista.Infrastructure.Repositories
{
    public class ProductRepository : GenericRepository<Product>, IProductRepository
    {
        private readonly StyleistaDbContext _context;

        public ProductRepository(StyleistaDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<Product>> GetAllProductsWithDetailsAsync()
        {
            return await _context.Products
                .Include(p => p.Category) 
                .Include(p => p.ProductImages) 
                .Include(p => p.ProductVariants)
                .Where(p => !p.IsDeleted && p.IsActive)
                .OrderByDescending(p => p.CreatedDate)
                .ToListAsync();
        }

        public async Task<Product> GetProductByIdWithDetailsAsync(Guid id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductImages.Where(pi => !pi.IsDeleted))
                .Include(p => p.ProductVariants.Where(pv => !pv.IsDeleted))
                    .ThenInclude(pv => pv.Color) 
                .Include(p => p.ProductVariants.Where(pv => !pv.IsDeleted))
                    .ThenInclude(pv => pv.Size)  

                .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
        }
    }
}
