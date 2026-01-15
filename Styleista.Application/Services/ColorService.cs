using Mapster;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class ColorService : IColorService
    {
        private readonly IGenericRepository<Color> _repository;

        public ColorService(IGenericRepository<Color> repository)
        {
            _repository = repository;
        }

        public async Task<ServiceResponse<List<ColorDto>>> GetAllColorsAsync()
        {
            var colors = await _repository.GetAllAsync();
            var dtos = colors.Adapt<List<ColorDto>>();
            return new ServiceResponse<List<ColorDto>>(dtos);
        }

        public async Task<ServiceResponse<Guid>> CreateColorAsync(CreateColorDto request)
        {
            var color = request.Adapt<Color>();
            color.Id = Guid.NewGuid();

            await _repository.AddAsync(color);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<Guid>(color.Id) { Message = "Renk eklendi." };
        }

        public async Task<ServiceResponse<bool>> UpdateColorAsync(UpdateColorDto request)
        {
            var color = await _repository.GetByIdAsync(request.Id);
            if (color == null) return new ServiceResponse<bool>("Renk bulunamadı.");

            color.Name = request.Name;
            color.HexCode = request.HexCode;

            await _repository.UpdateAsync(color);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<bool>(true) { Message = "Renk güncellendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteColorAsync(Guid id)
        {
            var color = await _repository.GetByIdAsync(id);
            if (color == null) return new ServiceResponse<bool>("Renk bulunamadı.");

            await _repository.DeleteAsync(id);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<bool>(true) { Message = "Renk silindi." };
        }
    }
}
