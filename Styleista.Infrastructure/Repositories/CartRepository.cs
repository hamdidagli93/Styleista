using Microsoft.EntityFrameworkCore;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;

namespace Styleista.Infrastructure.Repositories
{
    public class CartRepository : GenericRepository<Cart>, ICartRepository
    {
        private readonly StyleistaDbContext _context;

        public CartRepository(StyleistaDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<Cart> GetCartWithDetailsByUserIdAsync(Guid userId)
        {
            // PROFESYONEL YAKLAŞIM: Filtered Include
            // İlişkili tabloyu çekerken "Where" şartı koşuyoruz.
            // Böylece silinmiş (IsDeleted=true) olan satırlar SQL'den hiç gelmiyor.

            return await _context.Carts
                // 1. Sepet öğelerini getir ama SİLİNMİŞLERİ GETİRME!
                .Include(c => c.CartItems.Where(i => !i.IsDeleted))
                    .ThenInclude(ci => ci.ProductVariant)
                        .ThenInclude(pv => pv.Product)
                            .ThenInclude(p => p.ProductImages)

                // 2. Diğer varyasyon detaylarını da aynı filtreyle getir
                .Include(c => c.CartItems.Where(i => !i.IsDeleted))
                    .ThenInclude(ci => ci.ProductVariant)
                        .ThenInclude(pv => pv.Color)

                .Include(c => c.CartItems.Where(i => !i.IsDeleted))
                    .ThenInclude(ci => ci.ProductVariant)
                        .ThenInclude(pv => pv.Size)

                .FirstOrDefaultAsync(c => c.UserId == userId && !c.IsDeleted);
        }
    }
}