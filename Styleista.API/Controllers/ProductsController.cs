using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Services;

namespace Styleista.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateProductDto request)
        {
            var response = await _productService.CreateProductAsync(request);
            if (response.Success) return Ok(response);
            return BadRequest(response);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var response = await _productService.GetAllProductsAsync();
            return Ok(response);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? q, [FromQuery] int limit = 10)
        {
            var response = await _productService.SearchProductsAsync(q ?? "", limit);
            return Ok(response);
        }

        [HttpGet("filter")]
        public async Task<IActionResult> Filter([FromQuery] ProductFilterDto filter)
        {
            var response = await _productService.GetFilteredProductsAsync(filter);
            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var response = await _productService.GetProductDetailAsync(id);
            if (!response.Success) return NotFound(response);
            return Ok(response);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var response = await _productService.DeleteProductAsync(id);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(UpdateProductDto request)
        {
            var response = await _productService.UpdateProductAsync(request);
            if (!response.Success) return BadRequest(response);
            return Ok(response);
        }
    }
}