using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SizesController : ControllerBase
    {
        private readonly ISizeService _sizeService;

        public SizesController(ISizeService sizeService)
        {
            _sizeService = sizeService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _sizeService.GetAllSizesAsync();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateSizeDto request)
        {
            var result = await _sizeService.CreateSizeAsync(request);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(UpdateSizeDto request)
        {
            var result = await _sizeService.UpdateSizeAsync(request);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var result = await _sizeService.DeleteSizeAsync(id);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }
    }
}