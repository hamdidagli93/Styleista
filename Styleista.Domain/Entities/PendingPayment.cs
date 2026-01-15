using Styleista.Domain.Common;

namespace Styleista.Domain.Entities
{
    public class PendingPayment : BaseEntity
    {
        public Guid UserId { get; set; }
        public Guid AddressId { get; set; }
        public string Token { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public Guid? CouponId { get; set; }
        public string? CouponCode { get; set; }
        public string CartSnapshot { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
}
