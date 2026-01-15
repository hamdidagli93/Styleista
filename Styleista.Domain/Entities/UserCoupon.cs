using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public class UserCoupon : BaseEntity
    {
        public Guid UserId { get; set; }
        public AppUser User { get; set; }

        public Guid CouponId { get; set; }
        public Coupon Coupon { get; set; }
    }
}