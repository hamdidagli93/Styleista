using Styleista.Domain.Enums;

namespace Styleista.Application.DTOs;

public class CouponDto
{
    public Guid Id { get; set; }
    public string Code { get; set; }
    public string Description { get; set; }
    public DiscountType DiscountType { get; set; }
    public string DiscountTypeText { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal? MinimumOrderAmount { get; set; }
    public decimal? MaximumDiscountAmount { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int? UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public int? UsageLimitPerUser { get; set; }
    public bool IsActive { get; set; }
    public bool IsValid { get; set; }
    public bool IsPublic { get; set; }
    public int AssignedUserCount { get; set; }
}