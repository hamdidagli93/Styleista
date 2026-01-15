using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IProductService
    {
        Task<ServiceResponse<Guid>> CreateProductAsync(CreateProductDto createProductDto);

        Task<ServiceResponse<List<ProductDto>>> GetAllProductsAsync();

        Task<ServiceResponse<ProductDetailDto>> GetProductDetailAsync(Guid id);

        Task<ServiceResponse<bool>> DeleteProductAsync(Guid id);

        Task<ServiceResponse<bool>> UpdateProductAsync(UpdateProductDto updateProductDto);

        Task<ServiceResponse<List<ProductDto>>> SearchProductsAsync(string query, int limit = 10);

        Task<ServiceResponse<List<ProductDto>>> GetFilteredProductsAsync(ProductFilterDto filter);
    }
}