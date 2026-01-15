using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface ICategoryService
    {
        Task<ServiceResponse<bool>> CreateCategoryAsync(CreateCategoryDto createCategoryDto);
        Task<ServiceResponse<List<CategoryDto>>> GetAllCategoriesAsync();
        Task<ServiceResponse<CategoryDto>> GetCategoryByIdAsync(Guid id);
        Task<ServiceResponse<bool>> UpdateCategoryAsync(UpdateCategoryDto updateCategoryDto);
        Task<ServiceResponse<bool>> DeleteCategoryAsync(Guid id);
    }
}
