using Microsoft.EntityFrameworkCore;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;

namespace Styleista.Infrastructure.Repositories
{
    public class CouponRepository : GenericRepository<Coupon>, ICouponRepository
    {
        private readonly StyleistaDbContext _context;

        public CouponRepository(StyleistaDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<Coupon?> GetByCodeAsync(string code)
        {
            return await _context.Coupons
                .FirstOrDefaultAsync(c => c.Code == code.ToUpper() && !c.IsDeleted);
        }

        public async Task<List<Coupon>> GetActiveCouponsAsync()
        {
            var now = DateTime.Now;
            return await _context.Coupons
                .Where(c => !c.IsDeleted && c.IsActive && c.StartDate <= now && c.EndDate >= now)
                .OrderByDescending(c => c.CreatedDate)
                .ToListAsync();
        }

        public async Task<List<CouponUsage>> GetCouponUsageHistoryAsync(Guid couponId)
        {
            return await _context.CouponUsages
                .Where(u => u.CouponId == couponId && !u.IsDeleted)
                .Include(u => u.User)
                .Include(u => u.Order)
                .OrderByDescending(u => u.CreatedDate)
                .ToListAsync();
        }

        public async Task<List<CouponUsage>> GetUserCouponHistoryAsync(Guid userId)
        {
            return await _context.CouponUsages
                .Where(u => u.UserId == userId && !u.IsDeleted)
                .Include(u => u.Coupon)
                .Include(u => u.Order)
                .OrderByDescending(u => u.CreatedDate)
                .ToListAsync();
        }

        public async Task<int> GetUserUsageCountAsync(Guid couponId, Guid userId)
        {
            return await _context.CouponUsages
                .CountAsync(u => u.CouponId == couponId && u.UserId == userId && !u.IsDeleted);
        }

        public async Task<List<UserCoupon>> GetUserAssignedCouponsAsync(Guid userId)
        {
            return await _context.UserCoupons
                .Where(uc => uc.UserId == userId && !uc.IsDeleted)
                .Include(uc => uc.Coupon)
                .Where(uc => !uc.Coupon.IsDeleted && uc.Coupon.IsActive)
                .OrderByDescending(uc => uc.CreatedDate)
                .ToListAsync();
        }

        public async Task<bool> IsUserAssignedToCouponAsync(Guid userId, Guid couponId)
        {
            return await _context.UserCoupons
                .AnyAsync(uc => uc.UserId == userId && uc.CouponId == couponId && !uc.IsDeleted);
        }

        public async Task<int> GetAssignedUserCountAsync(Guid couponId)
        {
            return await _context.UserCoupons
                .CountAsync(uc => uc.CouponId == couponId && !uc.IsDeleted);
        }

        public async Task AssignCouponToUsersAsync(Guid couponId, List<Guid> userIds)
        {
            foreach (var userId in userIds)
            {
                var exists = await _context.UserCoupons
                    .AnyAsync(uc => uc.CouponId == couponId && uc.UserId == userId && !uc.IsDeleted);

                if (!exists)
                {
                    var userCoupon = new UserCoupon
                    {
                        Id = Guid.NewGuid(),
                        CouponId = couponId,
                        UserId = userId,
                        CreatedDate = DateTime.Now,
                        IsActive = true,
                        IsDeleted = false
                    };
                    await _context.UserCoupons.AddAsync(userCoupon);
                }
            }
            await _context.SaveChangesAsync();
        }

        public async Task RemoveUserFromCouponAsync(Guid couponId, Guid userId)
        {
            var userCoupon = await _context.UserCoupons
                .FirstOrDefaultAsync(uc => uc.CouponId == couponId && uc.UserId == userId && !uc.IsDeleted);

            if (userCoupon != null)
            {
                userCoupon.IsDeleted = true;
                await _context.SaveChangesAsync();
            }
        }
    }
}