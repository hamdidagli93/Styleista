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
    public class AddressesController : ControllerBase
    {
        private readonly IAddressService _addressService;

        public AddressesController(IAddressService addressService)
        {
            _addressService = addressService;
        }

        private Guid? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userIdString) ? null : Guid.Parse(userIdString);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyAddresses()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _addressService.GetUserAddressesAsync(userId.Value);
            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _addressService.GetByIdAsync(userId.Value, id);
            if (!response.Success) return NotFound(response);
            return Ok(response);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateAddressDto dto)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _addressService.CreateAsync(userId.Value, dto);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, UpdateAddressDto dto)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _addressService.UpdateAsync(userId.Value, id, dto);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var response = await _addressService.DeleteAsync(userId.Value, id);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }
    }
}