using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;
using System.Security.Claims;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductCommentsController : ControllerBase
    {
        private readonly IProductCommentService _commentService;

        public ProductCommentsController(IProductCommentService commentService)
        {
            _commentService = commentService;
        }

        private Guid? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? null : Guid.Parse(userIdString);
        }

        [HttpGet("product/{productId}")]
        public async Task<IActionResult> GetProductComments(Guid productId)
        {
            var response = await _commentService.GetProductCommentsAsync(productId);
            return Ok(response);
        }

        [HttpGet("product/{productId}/rating")]
        public async Task<IActionResult> GetProductRating(Guid productId)
        {
            var response = await _commentService.GetProductRatingAsync(productId);
            return Ok(response);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> AddComment(CreateCommentDto dto)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _commentService.AddCommentAsync(userId.Value, dto);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpGet("check/{productId}")]
        [Authorize]
        public async Task<IActionResult> HasUserCommented(Guid productId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _commentService.HasUserCommentedAsync(userId.Value, productId);
            return Ok(response);
        }


        [HttpGet("admin/all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllComments()
        {
            var response = await _commentService.GetAllCommentsAsync();
            return Ok(response);
        }

        [HttpPut("admin/approve/{commentId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ApproveComment(Guid commentId)
        {
            var response = await _commentService.ApproveCommentAsync(commentId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut("admin/reject/{commentId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RejectComment(Guid commentId)
        {
            var response = await _commentService.RejectCommentAsync(commentId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete("admin/{commentId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteComment(Guid commentId)
        {
            var response = await _commentService.DeleteCommentAsync(commentId);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }
    }
}
