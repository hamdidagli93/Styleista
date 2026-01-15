using Microsoft.EntityFrameworkCore;
using Styleista.Domain.Entities;
using Styleista.Infrastructure.Context;
using Styleista.Infrastructure.Persistence;
using System.Text.Json;

namespace Styleista.Infrastructure.SeedData
{
    public static class LocationSeeder
    {
        public static async Task SeedAsync(StyleistaDbContext context)
        {
            if (await context.Cities.AnyAsync())
                return;

            var jsonPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "SeedData", "turkey_locations.json");

            if (!File.Exists(jsonPath))
            {
                Console.WriteLine($"Seed data dosyası bulunamadı: {jsonPath}");
                return;
            }

            var jsonContent = await File.ReadAllTextAsync(jsonPath);
            var data = JsonSerializer.Deserialize<LocationData>(jsonContent, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (data?.Cities == null)
                return;

            foreach (var cityData in data.Cities)
            {
                var city = new City
                {
                    Id = Guid.NewGuid(),
                    Name = cityData.Name,
                    PlateCode = cityData.PlateCode,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false
                };

                await context.Cities.AddAsync(city);

                foreach (var districtName in cityData.Districts)
                {
                    var district = new District
                    {
                        Id = Guid.NewGuid(),
                        Name = districtName,
                        CityId = city.Id,
                        CreatedDate = DateTime.Now,
                        IsActive = true,
                        IsDeleted = false
                    };

                    await context.Districts.AddAsync(district);
                }
            }

            await context.SaveChangesAsync();
            Console.WriteLine("Lokasyon verileri başarıyla eklendi.");
        }

        private class LocationData
        {
            public List<CityData> Cities { get; set; }
        }

        private class CityData
        {
            public string PlateCode { get; set; }
            public string Name { get; set; }
            public List<string> Districts { get; set; }
        }
    }
}