using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.Interfaces.Services;
using System.Security.Claims;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FavoritesController : ControllerBase
    {
        private readonly IFavoriteService _favoriteService;

        public FavoritesController(IFavoriteService favoriteService)
        {
            _favoriteService = favoriteService;
        }

        private Guid? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? null : Guid.Parse(userIdString);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyFavorites()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _favoriteService.GetUserFavoritesAsync(userId.Value);
            return Ok(response);
        }

        [HttpGet("ids")]
        public async Task<IActionResult> GetMyFavoriteIds()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _favoriteService.GetUserFavoriteProductIdsAsync(userId.Value);
            return Ok(response);
        }

        [HttpPost("{productId}")]
        public async Task<IActionResult> AddToFavorites(Guid productId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _favoriteService.AddToFavoritesAsync(userId.Value, productId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveFromFavorites(Guid productId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _favoriteService.RemoveFromFavoritesAsync(userId.Value, productId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpGet("check/{productId}")]
        public async Task<IActionResult> IsFavorite(Guid productId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _favoriteService.IsFavoriteAsync(userId.Value, productId);
            return Ok(response);
        }
    }
}