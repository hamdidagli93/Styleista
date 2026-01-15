using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface ICouponService
    {
        Task<ServiceResponse<List<CouponDto>>> GetAllCouponsAsync();
        Task<ServiceResponse<CouponDto>> GetCouponByIdAsync(Guid id);
        Task<ServiceResponse<CouponDto>> CreateCouponAsync(CreateCouponDto dto);
        Task<ServiceResponse<CouponDto>> UpdateCouponAsync(Guid id, UpdateCouponDto dto);
        Task<ServiceResponse<bool>> DeleteCouponAsync(Guid id);
        Task<ServiceResponse<bool>> ToggleActiveAsync(Guid id);

        Task<ServiceResponse<bool>> AssignCouponToUsersAsync(Guid couponId, List<Guid> userIds);
        Task<ServiceResponse<bool>> RemoveUserFromCouponAsync(Guid couponId, Guid userId);
        Task<ServiceResponse<List<AssignedUserDto>>> GetAssignedUsersAsync(Guid couponId);

        Task<ServiceResponse<ApplyCouponResultDto>> ValidateCouponAsync(string code, decimal cartTotal, Guid userId);
        Task<ServiceResponse<bool>> UseCouponAsync(Guid couponId, Guid userId, Guid orderId, decimal discountApplied);
        Task<ServiceResponse<List<UserCouponDto>>> GetMyCouponsAsync(Guid userId);
    }
}