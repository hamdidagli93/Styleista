using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class AddressService : IAddressService
    {
        private readonly IGenericRepository<Address> _addressRepository;
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IGenericRepository<District> _districtRepository;

        public AddressService(
            IGenericRepository<Address> addressRepository,
            IGenericRepository<City> cityRepository,
            IGenericRepository<District> districtRepository)
        {
            _addressRepository = addressRepository;
            _cityRepository = cityRepository;
            _districtRepository = districtRepository;
        }

        public async Task<ServiceResponse<List<AddressDto>>> GetUserAddressesAsync(Guid userId)
        {
            var addresses = await _addressRepository.FindAsync(a => a.UserId == userId && !a.IsDeleted);

            var dtoList = new List<AddressDto>();
            foreach (var address in addresses)
            {
                var city = await _cityRepository.GetByIdAsync(address.CityId);
                var district = await _districtRepository.GetByIdAsync(address.DistrictId);

                dtoList.Add(new AddressDto
                {
                    Id = address.Id,
                    Title = address.Title,
                    CityId = address.CityId,
                    CityName = city?.Name ?? "",
                    DistrictId = address.DistrictId,
                    DistrictName = district?.Name ?? "",
                    FullAddress = address.FullAddress,
                    ZipCode = address.ZipCode,
                    Country = address.Country,
                    Type = address.Type
                });
            }

            return new ServiceResponse<List<AddressDto>>(dtoList);
        }

        public async Task<ServiceResponse<AddressDto>> GetByIdAsync(Guid userId, Guid addressId)
        {
            var address = await _addressRepository.GetByIdAsync(addressId);
            if (address == null || address.UserId != userId)
                return new ServiceResponse<AddressDto>("Adres bulunamadı.");

            var city = await _cityRepository.GetByIdAsync(address.CityId);
            var district = await _districtRepository.GetByIdAsync(address.DistrictId);

            var dto = new AddressDto
            {
                Id = address.Id,
                Title = address.Title,
                CityId = address.CityId,
                CityName = city?.Name ?? "",
                DistrictId = address.DistrictId,
                DistrictName = district?.Name ?? "",
                FullAddress = address.FullAddress,
                ZipCode = address.ZipCode,
                Country = address.Country,
                Type = address.Type
            };

            return new ServiceResponse<AddressDto>(dto);
        }

        public async Task<ServiceResponse<AddressDto>> CreateAsync(Guid userId, CreateAddressDto dto)
        {
            var city = await _cityRepository.GetByIdAsync(dto.CityId);
            if (city == null)
                return new ServiceResponse<AddressDto>("Geçersiz şehir.");

            var district = await _districtRepository.GetByIdAsync(dto.DistrictId);
            if (district == null || district.CityId != dto.CityId)
                return new ServiceResponse<AddressDto>("Geçersiz ilçe.");

            var address = new Address
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Title = dto.Title,
                CityId = dto.CityId,
                DistrictId = dto.DistrictId,
                FullAddress = dto.FullAddress,
                ZipCode = dto.ZipCode,
                Country = dto.Country ?? "Türkiye",
                Type = dto.Type,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _addressRepository.AddAsync(address);
            await _addressRepository.SaveChangesAsync();

            var resultDto = new AddressDto
            {
                Id = address.Id,
                Title = address.Title,
                CityId = address.CityId,
                CityName = city.Name,
                DistrictId = address.DistrictId,
                DistrictName = district.Name,
                FullAddress = address.FullAddress,
                ZipCode = address.ZipCode,
                Country = address.Country,
                Type = address.Type
            };

            return new ServiceResponse<AddressDto>(resultDto) { Message = "Adres oluşturuldu." };
        }

        public async Task<ServiceResponse<bool>> UpdateAsync(Guid userId, Guid addressId, UpdateAddressDto dto)
        {
            var address = await _addressRepository.GetByIdAsync(addressId);
            if (address == null || address.UserId != userId)
                return new ServiceResponse<bool>("Adres bulunamadı.");

            var city = await _cityRepository.GetByIdAsync(dto.CityId);
            if (city == null)
                return new ServiceResponse<bool>("Geçersiz şehir.");

            var district = await _districtRepository.GetByIdAsync(dto.DistrictId);
            if (district == null || district.CityId != dto.CityId)
                return new ServiceResponse<bool>("Geçersiz ilçe.");

            address.Title = dto.Title;
            address.CityId = dto.CityId;
            address.DistrictId = dto.DistrictId;
            address.FullAddress = dto.FullAddress;
            address.ZipCode = dto.ZipCode;
            address.Country = dto.Country ?? "Türkiye";
            address.Type = dto.Type;
            address.UpdatedDate = DateTime.Now;

            await _addressRepository.UpdateAsync(address);
            await _addressRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Adres güncellendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteAsync(Guid userId, Guid addressId)
        {
            var address = await _addressRepository.GetByIdAsync(addressId);
            if (address == null || address.UserId != userId)
                return new ServiceResponse<bool>("Adres bulunamadı.");

            await _addressRepository.DeleteAsync(addressId);
            await _addressRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Adres silindi." };
        }
    }
}