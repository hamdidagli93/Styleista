using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.Interfaces.Services;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ImagesController : ControllerBase
    {
        private readonly IImageService _imageService;

        public ImagesController(IImageService imageService)
        {
            _imageService = imageService;
        }

        [HttpPost("upload")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { error = "Dosya seçilmedi." });

            using var stream = file.OpenReadStream();
            var response = await _imageService.UploadImageAsync(stream, file.FileName);

            if (!response.Success)
                return BadRequest(new { error = response.Message });

            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var imageUrl = $"{baseUrl}/{response.Data}";

            return Ok(new { url = imageUrl });
        }

        [HttpDelete]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteImage([FromQuery] string path)
        {
            var response = await _imageService.DeleteImageAsync(path);

            if (!response.Success)
                return BadRequest(response);

            return Ok(response);
        }
    }
}