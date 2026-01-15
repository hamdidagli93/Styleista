using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;
using System.Security.Claims;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartsController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartsController(ICartService cartService)
        {
            _cartService = cartService;
        }

        private Guid? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? null : Guid.Parse(userIdString);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart(AddToCartDto request)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _cartService.AddToCartAsync(userId.Value, request);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyCart()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _cartService.GetCartByUserIdAsync(userId.Value);
            return Ok(response);
        }

        [HttpDelete("{cartItemId}")]
        public async Task<IActionResult> RemoveFromCart(Guid cartItemId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _cartService.RemoveFromCartAsync(userId.Value, cartItemId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut("{cartItemId}")]
        public async Task<IActionResult> UpdateQuantity(Guid cartItemId, [FromBody] UpdateCartItemDto request)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _cartService.UpdateQuantityAsync(userId.Value, cartItemId, request.Quantity);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _cartService.ClearCartAsync(userId.Value);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }
    }
}