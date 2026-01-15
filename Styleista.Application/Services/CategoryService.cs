using Mapster;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly IGenericRepository<Category> _categoryRepository;

        public CategoryService(IGenericRepository<Category> categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        public async Task<ServiceResponse<bool>> CreateCategoryAsync(CreateCategoryDto createCategoryDto)
        {
            if (string.IsNullOrEmpty(createCategoryDto.Name))
                return new ServiceResponse<bool>("Kategori adı boş olamaz.");

            var category = createCategoryDto.Adapt<Category>();
            category.Id = Guid.NewGuid();
            category.CreatedDate = DateTime.Now;
            category.IsActive = true;
            category.IsDeleted = false;

            await _categoryRepository.AddAsync(category);
            await _categoryRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Kategori oluşturuldu." };
        }

        public async Task<ServiceResponse<List<CategoryDto>>> GetAllCategoriesAsync()
        {
            var categories = await _categoryRepository.GetAllAsync();
            var dtos = categories.Adapt<List<CategoryDto>>();
            return new ServiceResponse<List<CategoryDto>>(dtos);
        }

        public async Task<ServiceResponse<CategoryDto>> GetCategoryByIdAsync(Guid id)
        {
            var category = await _categoryRepository.GetByIdAsync(id);
            if (category == null)
                return new ServiceResponse<CategoryDto>("Kategori bulunamadı.");

            var dto = category.Adapt<CategoryDto>();
            return new ServiceResponse<CategoryDto>(dto);
        }

        public async Task<ServiceResponse<bool>> UpdateCategoryAsync(UpdateCategoryDto updateCategoryDto)
        {
            var existing = await _categoryRepository.GetByIdAsync(updateCategoryDto.Id);
            if (existing == null)
                return new ServiceResponse<bool>("Kategori bulunamadı.");

            if (updateCategoryDto.ParentId == updateCategoryDto.Id)
            {
                return new ServiceResponse<bool>("Bir kategori kendisinin alt kategorisi olamaz.");
            }

            existing.Name = updateCategoryDto.Name;
            existing.ParentId = updateCategoryDto.ParentId;
            existing.UpdatedDate = DateTime.Now;

            await _categoryRepository.UpdateAsync(existing);
            await _categoryRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Kategori güncellendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteCategoryAsync(Guid id)
        {
            try
            {
                var category = await _categoryRepository.GetByIdAsync(id);
                if (category == null)
                    return new ServiceResponse<bool>("Kategori bulunamadı.");

                await _categoryRepository.DeleteAsync(id);
                await _categoryRepository.SaveChangesAsync();

                return new ServiceResponse<bool>(true) { Message = "Kategori silindi." };
            }
            catch (Exception)
            {
                return new ServiceResponse<bool>("Bu kategori silinemez çünkü altında başka kategoriler veya ürünler var.");
            }
        }
    }
}