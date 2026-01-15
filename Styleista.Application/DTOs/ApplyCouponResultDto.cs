using Styleista.Domain.Enums;


namespace Styleista.Application.DTOs
{
    public class ApplyCouponResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string CouponCode { get; set; }
        public DiscountType DiscountType { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal OriginalTotal { get; set; }
        public decimal NewTotal { get; set; }
        public bool FreeShipping { get; set; }
    }
}
