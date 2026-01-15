using Styleista.Domain.Entities;

namespace Styleista.Application.Interfaces.Repositories
{
    public interface ICouponRepository : IGenericRepository<Coupon>
    {
        Task<Coupon?> GetByCodeAsync(string code);
        Task<List<Coupon>> GetActiveCouponsAsync();
        Task<List<CouponUsage>> GetCouponUsageHistoryAsync(Guid couponId);
        Task<List<CouponUsage>> GetUserCouponHistoryAsync(Guid userId);
        Task<int> GetUserUsageCountAsync(Guid couponId, Guid userId);
        Task<List<UserCoupon>> GetUserAssignedCouponsAsync(Guid userId);
        Task<bool> IsUserAssignedToCouponAsync(Guid userId, Guid couponId);
        Task<int> GetAssignedUserCountAsync(Guid couponId);
        Task AssignCouponToUsersAsync(Guid couponId, List<Guid> userIds);
        Task RemoveUserFromCouponAsync(Guid couponId, Guid userId);
    }
}
