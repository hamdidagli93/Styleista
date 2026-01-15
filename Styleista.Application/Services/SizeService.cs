using Mapster;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class SizeService : ISizeService
    {
        private readonly IGenericRepository<Size> _repository;

        public SizeService(IGenericRepository<Size> repository)
        {
            _repository = repository;
        }

        public async Task<ServiceResponse<List<SizeDto>>> GetAllSizesAsync()
        {
            var sizes = await _repository.GetAllAsync();
            var dtos = sizes.Adapt<List<SizeDto>>();
            return new ServiceResponse<List<SizeDto>>(dtos);
        }

        public async Task<ServiceResponse<Guid>> CreateSizeAsync(CreateSizeDto request)
        {
            var size = request.Adapt<Size>();
            size.Id = Guid.NewGuid();

            await _repository.AddAsync(size);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<Guid>(size.Id) { Message = "Beden eklendi." };
        }

        public async Task<ServiceResponse<bool>> UpdateSizeAsync(UpdateSizeDto request)
        {
            var size = await _repository.GetByIdAsync(request.Id);
            if (size == null) return new ServiceResponse<bool>("Beden bulunamadı.");

            size.Name = request.Name;

            await _repository.UpdateAsync(size);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<bool>(true) { Message = "Beden güncellendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteSizeAsync(Guid id)
        {
            var size = await _repository.GetByIdAsync(id);
            if (size == null) return new ServiceResponse<bool>("Beden bulunamadı.");

            await _repository.DeleteAsync(id);
            await _repository.SaveChangesAsync();
            return new ServiceResponse<bool>(true) { Message = "Beden silindi." };
        }
    }
}
