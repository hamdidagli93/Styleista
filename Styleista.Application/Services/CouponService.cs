using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;
using Styleista.Domain.Enums;

namespace Styleista.Application.Services
{
    public class CouponService : ICouponService
    {
        private readonly ICouponRepository _couponRepository;
        private readonly IGenericRepository<CouponUsage> _couponUsageRepository;
        private readonly IGenericRepository<AppUser> _userRepository;

        public CouponService(
            ICouponRepository couponRepository,
            IGenericRepository<CouponUsage> couponUsageRepository,
            IGenericRepository<AppUser> userRepository)
        {
            _couponRepository = couponRepository;
            _couponUsageRepository = couponUsageRepository;
            _userRepository = userRepository;
        }

        public async Task<ServiceResponse<List<CouponDto>>> GetAllCouponsAsync()
        {
            var coupons = await _couponRepository.GetAllAsync();
            var now = DateTime.Now;

            var dtos = new List<CouponDto>();
            foreach (var c in coupons.Where(c => !c.IsDeleted).OrderByDescending(c => c.CreatedDate))
            {
                var dto = MapToDto(c, now);
                dto.AssignedUserCount = await _couponRepository.GetAssignedUserCountAsync(c.Id);
                dtos.Add(dto);
            }

            return new ServiceResponse<List<CouponDto>>(dtos);
        }

        public async Task<ServiceResponse<CouponDto>> GetCouponByIdAsync(Guid id)
        {
            var coupon = await _couponRepository.GetByIdAsync(id);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<CouponDto>("Kupon bulunamadı.");

            var dto = MapToDto(coupon, DateTime.Now);
            dto.AssignedUserCount = await _couponRepository.GetAssignedUserCountAsync(id);
            return new ServiceResponse<CouponDto>(dto);
        }

        public async Task<ServiceResponse<CouponDto>> CreateCouponAsync(CreateCouponDto dto)
        {
            var existing = await _couponRepository.GetByCodeAsync(dto.Code);
            if (existing != null)
                return new ServiceResponse<CouponDto>("Bu kupon kodu zaten kullanılıyor.");

            if (dto.DiscountType == DiscountType.Percentage && (dto.DiscountValue <= 0 || dto.DiscountValue > 100))
                return new ServiceResponse<CouponDto>("Yüzde indirimi 1-100 arasında olmalıdır.");

            if (dto.DiscountType == DiscountType.FixedAmount && dto.DiscountValue <= 0)
                return new ServiceResponse<CouponDto>("İndirim tutarı 0'dan büyük olmalıdır.");

            if (dto.EndDate <= dto.StartDate)
                return new ServiceResponse<CouponDto>("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.");

            var coupon = new Coupon
            {
                Id = Guid.NewGuid(),
                Code = dto.Code.ToUpper().Trim(),
                Description = dto.Description,
                DiscountType = dto.DiscountType,
                DiscountValue = dto.DiscountValue,
                MinimumOrderAmount = dto.MinimumOrderAmount,
                MaximumDiscountAmount = dto.MaximumDiscountAmount,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                UsageLimit = dto.UsageLimit,
                UsageLimitPerUser = dto.UsageLimitPerUser,
                UsedCount = 0,
                IsPublic = dto.IsPublic,
                IsActive = true,
                IsDeleted = false,
                CreatedDate = DateTime.Now
            };

            await _couponRepository.AddAsync(coupon);
            await _couponRepository.SaveChangesAsync();

            return new ServiceResponse<CouponDto>(MapToDto(coupon, DateTime.Now)) { Message = "Kupon başarıyla oluşturuldu." };
        }

        public async Task<ServiceResponse<CouponDto>> UpdateCouponAsync(Guid id, UpdateCouponDto dto)
        {
            var coupon = await _couponRepository.GetByIdAsync(id);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<CouponDto>("Kupon bulunamadı.");

            if (coupon.Code != dto.Code.ToUpper())
            {
                var existing = await _couponRepository.GetByCodeAsync(dto.Code);
                if (existing != null && existing.Id != id)
                    return new ServiceResponse<CouponDto>("Bu kupon kodu zaten kullanılıyor.");
            }

            coupon.Code = dto.Code.ToUpper().Trim();
            coupon.Description = dto.Description;
            coupon.DiscountType = dto.DiscountType;
            coupon.DiscountValue = dto.DiscountValue;
            coupon.MinimumOrderAmount = dto.MinimumOrderAmount;
            coupon.MaximumDiscountAmount = dto.MaximumDiscountAmount;
            coupon.StartDate = dto.StartDate;
            coupon.EndDate = dto.EndDate;
            coupon.UsageLimit = dto.UsageLimit;
            coupon.UsageLimitPerUser = dto.UsageLimitPerUser;
            coupon.IsPublic = dto.IsPublic;
            coupon.IsActive = dto.IsActive;
            coupon.UpdatedDate = DateTime.Now;

            await _couponRepository.UpdateAsync(coupon);
            await _couponRepository.SaveChangesAsync();

            var resultDto = MapToDto(coupon, DateTime.Now);
            resultDto.AssignedUserCount = await _couponRepository.GetAssignedUserCountAsync(id);
            return new ServiceResponse<CouponDto>(resultDto) { Message = "Kupon başarıyla güncellendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteCouponAsync(Guid id)
        {
            var coupon = await _couponRepository.GetByIdAsync(id);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<bool>("Kupon bulunamadı.");

            coupon.IsDeleted = true;
            await _couponRepository.UpdateAsync(coupon);
            await _couponRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Kupon silindi." };
        }

        public async Task<ServiceResponse<bool>> ToggleActiveAsync(Guid id)
        {
            var coupon = await _couponRepository.GetByIdAsync(id);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<bool>("Kupon bulunamadı.");

            coupon.IsActive = !coupon.IsActive;
            await _couponRepository.UpdateAsync(coupon);
            await _couponRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = coupon.IsActive ? "Kupon aktifleştirildi." : "Kupon pasifleştirildi." };
        }

        public async Task<ServiceResponse<bool>> AssignCouponToUsersAsync(Guid couponId, List<Guid> userIds)
        {
            var coupon = await _couponRepository.GetByIdAsync(couponId);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<bool>("Kupon bulunamadı.");

            await _couponRepository.AssignCouponToUsersAsync(couponId, userIds);
            return new ServiceResponse<bool>(true) { Message = $"{userIds.Count} kullanıcıya kupon atandı." };
        }

        public async Task<ServiceResponse<bool>> RemoveUserFromCouponAsync(Guid couponId, Guid userId)
        {
            await _couponRepository.RemoveUserFromCouponAsync(couponId, userId);
            return new ServiceResponse<bool>(true) { Message = "Kullanıcı kupondan kaldırıldı." };
        }

        public async Task<ServiceResponse<List<AssignedUserDto>>> GetAssignedUsersAsync(Guid couponId)
        {
            var coupon = await _couponRepository.GetByIdAsync(couponId);
            if (coupon == null || coupon.IsDeleted)
                return new ServiceResponse<List<AssignedUserDto>>("Kupon bulunamadı.");

            var userCoupons = await _couponRepository.GetUserAssignedCouponsAsync(couponId);

            var allUsers = await _userRepository.GetAllAsync();
            var assignedUserCoupons = userCoupons.Where(uc => uc.CouponId == couponId).ToList();

            var dtos = new List<AssignedUserDto>();

            return new ServiceResponse<List<AssignedUserDto>>(dtos);
        }

        public async Task<ServiceResponse<ApplyCouponResultDto>> ValidateCouponAsync(string code, decimal cartTotal, Guid userId)
        {
            var coupon = await _couponRepository.GetByCodeAsync(code);

            if (coupon == null)
                return new ServiceResponse<ApplyCouponResultDto>("Geçersiz kupon kodu.");

            var now = DateTime.Now;

            if (!coupon.IsPublic)
            {
                var isAssigned = await _couponRepository.IsUserAssignedToCouponAsync(userId, coupon.Id);
                if (!isAssigned)
                    return new ServiceResponse<ApplyCouponResultDto>("Bu kuponu kullanma yetkiniz yok.");
            }

            if (!coupon.IsActive)
                return new ServiceResponse<ApplyCouponResultDto>("Bu kupon aktif değil.");

            if (now < coupon.StartDate)
                return new ServiceResponse<ApplyCouponResultDto>("Bu kupon henüz başlamamış.");

            if (now > coupon.EndDate)
                return new ServiceResponse<ApplyCouponResultDto>("Bu kuponun süresi dolmuş.");

            if (coupon.UsageLimit.HasValue && coupon.UsedCount >= coupon.UsageLimit.Value)
                return new ServiceResponse<ApplyCouponResultDto>("Bu kuponun kullanım limiti dolmuş.");

            if (coupon.UsageLimitPerUser.HasValue)
            {
                var userUsageCount = await _couponRepository.GetUserUsageCountAsync(coupon.Id, userId);
                if (userUsageCount >= coupon.UsageLimitPerUser.Value)
                    return new ServiceResponse<ApplyCouponResultDto>("Bu kuponu daha fazla kullanamazsınız.");
            }

            if (coupon.MinimumOrderAmount.HasValue && cartTotal < coupon.MinimumOrderAmount.Value)
                return new ServiceResponse<ApplyCouponResultDto>($"Bu kupon minimum {coupon.MinimumOrderAmount:N0} TL sepet tutarı gerektiriyor.");

            decimal discountAmount = 0;
            bool freeShipping = false;

            switch (coupon.DiscountType)
            {
                case DiscountType.Percentage:
                    discountAmount = cartTotal * (coupon.DiscountValue / 100);
                    if (coupon.MaximumDiscountAmount.HasValue && discountAmount > coupon.MaximumDiscountAmount.Value)
                        discountAmount = coupon.MaximumDiscountAmount.Value;
                    break;

                case DiscountType.FixedAmount:
                    discountAmount = coupon.DiscountValue;
                    if (discountAmount > cartTotal)
                        discountAmount = cartTotal;
                    break;

                case DiscountType.FreeShipping:
                    freeShipping = true;
                    break;
            }

            var result = new ApplyCouponResultDto
            {
                Success = true,
                Message = "Kupon uygulandı.",
                CouponCode = coupon.Code,
                DiscountType = coupon.DiscountType,
                DiscountAmount = discountAmount,
                OriginalTotal = cartTotal,
                NewTotal = cartTotal - discountAmount,
                FreeShipping = freeShipping
            };

            return new ServiceResponse<ApplyCouponResultDto>(result);
        }

        public async Task<ServiceResponse<bool>> UseCouponAsync(Guid couponId, Guid userId, Guid orderId, decimal discountApplied)
        {
            var coupon = await _couponRepository.GetByIdAsync(couponId);
            if (coupon == null)
                return new ServiceResponse<bool>("Kupon bulunamadı.");

            var usage = new CouponUsage
            {
                Id = Guid.NewGuid(),
                CouponId = couponId,
                UserId = userId,
                OrderId = orderId,
                DiscountApplied = discountApplied,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _couponUsageRepository.AddAsync(usage);
            coupon.UsedCount++;
            await _couponRepository.UpdateAsync(coupon);
            await _couponRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true);
        }

        public async Task<ServiceResponse<List<UserCouponDto>>> GetMyCouponsAsync(Guid userId)
        {
            var userCoupons = await _couponRepository.GetUserAssignedCouponsAsync(userId);
            var now = DateTime.Now;

            var dtos = userCoupons
                .Where(uc => uc.Coupon != null && uc.Coupon.EndDate >= now)
                .Select(uc => new UserCouponDto
                {
                    Id = uc.Coupon.Id,
                    Code = uc.Coupon.Code,
                    Description = uc.Coupon.Description,
                    DiscountType = uc.Coupon.DiscountType,
                    DiscountTypeText = uc.Coupon.DiscountType switch
                    {
                        DiscountType.Percentage => "Yüzde İndirim",
                        DiscountType.FixedAmount => "Sabit Tutar",
                        DiscountType.FreeShipping => "Ücretsiz Kargo",
                        _ => "Bilinmiyor"
                    },
                    DiscountValue = uc.Coupon.DiscountValue,
                    MinimumOrderAmount = uc.Coupon.MinimumOrderAmount,
                    EndDate = uc.Coupon.EndDate,
                    IsValid = uc.Coupon.IsActive && now >= uc.Coupon.StartDate && now <= uc.Coupon.EndDate
                })
                .ToList();

            return new ServiceResponse<List<UserCouponDto>>(dtos);
        }

        private CouponDto MapToDto(Coupon c, DateTime now)
        {
            return new CouponDto
            {
                Id = c.Id,
                Code = c.Code,
                Description = c.Description,
                DiscountType = c.DiscountType,
                DiscountTypeText = c.DiscountType switch
                {
                    DiscountType.Percentage => "Yüzde İndirim",
                    DiscountType.FixedAmount => "Sabit Tutar",
                    DiscountType.FreeShipping => "Ücretsiz Kargo",
                    _ => "Bilinmiyor"
                },
                DiscountValue = c.DiscountValue,
                MinimumOrderAmount = c.MinimumOrderAmount,
                MaximumDiscountAmount = c.MaximumDiscountAmount,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                UsageLimit = c.UsageLimit,
                UsedCount = c.UsedCount,
                UsageLimitPerUser = c.UsageLimitPerUser,
                IsPublic = c.IsPublic,
                IsActive = c.IsActive,
                IsValid = c.IsActive && now >= c.StartDate && now <= c.EndDate
            };
        }
    }
}