using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;
using System.Security.Claims;

namespace Styleista.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpPost("initiate")]
        [Authorize]
        public async Task<IActionResult> InitiatePayment([FromBody] InitiatePaymentDto dto)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var result = await _paymentService.InitiatePaymentAsync(userId, dto);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("complete")]
        public async Task<IActionResult> CompletePayment([FromBody] PaymentCallbackDto dto)
        {
            var result = await _paymentService.CompletePaymentAsync(dto.Token);
            return Ok(result);
        }

        [HttpPost("callback")]
        [HttpGet("callback")]
        [AllowAnonymous]
        public async Task<IActionResult> PaymentCallback()
        {
            string? token = null;

            token = Request.Query["token"].FirstOrDefault();

            if (string.IsNullOrEmpty(token))
            {
                Request.EnableBuffering();
                Request.Body.Position = 0;

                using var reader = new StreamReader(Request.Body, leaveOpen: true);
                var body = await reader.ReadToEndAsync();

                if (!string.IsNullOrEmpty(body))
                {
                    var pairs = body.Split('&');
                    foreach (var pair in pairs)
                    {
                        var keyValue = pair.Split('=');
                        if (keyValue.Length == 2 && keyValue[0] == "token")
                        {
                            token = Uri.UnescapeDataString(keyValue[1]);
                            break;
                        }
                    }
                }
            }

            if (string.IsNullOrEmpty(token))
            {
                return Redirect("http://localhost:5173/payment/result?success=false&code=1");
            }

            try
            {
                var result = await _paymentService.CompletePaymentAsync(token);

                if (result.Success && result.Data != null && result.Data.Success)
                {
                    return Redirect($"http://localhost:5173/payment/result?success=true&orderId={result.Data.OrderId}");
                }

                return Redirect("http://localhost:5173/payment/result?success=false&code=2");
            }
            catch
            {
                return Redirect("http://localhost:5173/payment/result?success=false&code=3");
            }
        }
    }
}