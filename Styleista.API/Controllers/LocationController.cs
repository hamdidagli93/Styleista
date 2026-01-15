using Microsoft.AspNetCore.Mvc;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Domain.Entities;

namespace Styleista.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LocationController : ControllerBase
    {
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IGenericRepository<District> _districtRepository;

        public LocationController(
            IGenericRepository<City> cityRepository,
            IGenericRepository<District> districtRepository)
        {
            _cityRepository = cityRepository;
            _districtRepository = districtRepository;
        }

        [HttpGet("cities")]
        public async Task<IActionResult> GetCities()
        {
            var cities = await _cityRepository.GetAllAsync();
            var result = cities
                .Where(c => !c.IsDeleted && c.IsActive)
                .OrderBy(c => c.Name)
                .Select(c => new { c.Id, c.Name, c.PlateCode })
                .ToList();

            return Ok(result);
        }

        [HttpGet("cities/{cityId}/districts")]
        public async Task<IActionResult> GetDistricts(Guid cityId)
        {
            var districts = await _districtRepository.FindAsync(d => d.CityId == cityId && !d.IsDeleted && d.IsActive);
            var result = districts
                .OrderBy(d => d.Name)
                .Select(d => new { d.Id, d.Name })
                .ToList();

            return Ok(result);
        }
    }
}
