using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Migrations;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;
using System.Security.Claims;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CouponsController : ControllerBase
    {
        private readonly ICouponService _couponService;

        public CouponsController(ICouponService couponService)
        {
            _couponService = couponService;
        }

        private Guid? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? null : Guid.Parse(userIdString);
        }


        [HttpGet("admin/all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllCoupons()
        {
            var response = await _couponService.GetAllCouponsAsync();
            return Ok(response);
        }

        [HttpGet("admin/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetCouponById(Guid id)
        {
            var response = await _couponService.GetCouponByIdAsync(id);
            if (!response.Success) return NotFound(response);
            return Ok(response);
        }

        [HttpPost("admin")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCoupon(CreateCouponDto dto)
        {
            var response = await _couponService.CreateCouponAsync(dto);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut("admin/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCoupon(Guid id, UpdateCouponDto dto)
        {
            var response = await _couponService.UpdateCouponAsync(id, dto);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete("admin/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCoupon(Guid id)
        {
            var response = await _couponService.DeleteCouponAsync(id);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut("admin/{id}/toggle")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleActive(Guid id)
        {
            var response = await _couponService.ToggleActiveAsync(id);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }


        [HttpPost("admin/{couponId}/assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AssignCouponToUsers(Guid couponId, [FromBody] List<Guid> userIds)
        {
            var response = await _couponService.AssignCouponToUsersAsync(couponId, userIds);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete("admin/{couponId}/users/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RemoveUserFromCoupon(Guid couponId, Guid userId)
        {
            var response = await _couponService.RemoveUserFromCouponAsync(couponId, userId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpGet("admin/{couponId}/users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAssignedUsers(Guid couponId)
        {
            var response = await _couponService.GetAssignedUsersAsync(couponId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }


        [HttpPost("validate")]
        [Authorize]
        public async Task<IActionResult> ValidateCoupon([FromBody] ValidateCouponRequest request)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _couponService.ValidateCouponAsync(request.Code, request.CartTotal, userId.Value);
            return Ok(response);
        }

        [HttpGet("my-coupons")]
        [Authorize]
        public async Task<IActionResult> GetMyCoupons()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _couponService.GetMyCouponsAsync(userId.Value);
            return Ok(response);
        }
    }
}