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
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto request)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var response = await _orderService.CreateOrderAsync(Guid.Parse(userIdString), request);

            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyOrders()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var response = await _orderService.GetMyOrdersAsync(Guid.Parse(userIdString));

            return Ok(response);
        }

        [HttpGet("admin/all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var response = await _orderService.GetAllOrdersAsync();
            return Ok(response);
        }

        [HttpPut("admin/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(UpdateOrderStatusDto request)
        {
            var response = await _orderService.UpdateOrderStatusAsync(request);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }
    }
}