using Styleista.Domain.Enums;


namespace Styleista.Application.DTOs
{
    public class UserCouponDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string Description { get; set; }
        public DiscountType DiscountType { get; set; }
        public string DiscountTypeText { get; set; }
        public decimal DiscountValue { get; set; }
        public decimal? MinimumOrderAmount { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsValid { get; set; }
    }
}
