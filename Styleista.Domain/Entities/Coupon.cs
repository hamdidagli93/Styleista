using Styleista.Domain.Common;
using Styleista.Domain.Enums;

namespace Styleista.Domain.Entities
{
    public class Coupon : BaseEntity
    {
        public string Code { get; set; }
        public string Description { get; set; }
        public DiscountType DiscountType { get; set; }
        public decimal DiscountValue { get; set; }
        public decimal? MinimumOrderAmount { get; set; }
        public decimal? MaximumDiscountAmount { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int? UsageLimit { get; set; }
        public int UsedCount { get; set; }
        public int? UsageLimitPerUser { get; set; }

        public bool IsPublic { get; set; }

        public ICollection<CouponUsage> CouponUsages { get; set; }
        public ICollection<UserCoupon> UserCoupons { get; set; }
    }
}