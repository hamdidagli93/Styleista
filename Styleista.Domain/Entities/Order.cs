using Styleista.Domain.Common;
using Styleista.Domain.Enums;

namespace Styleista.Domain.Entities
{
    public sealed class Order : BaseEntity
    {
        public string OrderCode { get; set; }
        public Guid UserId { get; set; }
        public AppUser AppUser { get; set; }

        public decimal SubTotal { get; set; }
        public decimal ShippingCost { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }

        public Guid? CouponId { get; set; }
        public Coupon? Coupon { get; set; }
        public string? CouponCode { get; set; }

        public OrderStatus Status { get; set; }
        public string ShippingAddress { get; set; }
        public string? PaymentTransactionId { get; set; }
        public string? ShippingTrackingNumber { get; set; }

        public ICollection<OrderItem> OrderItems { get; set; }
    }
}