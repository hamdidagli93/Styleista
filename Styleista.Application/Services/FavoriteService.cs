using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class FavoriteService : IFavoriteService
    {
        private readonly IFavoriteRepository _favoriteRepository;
        private readonly IGenericRepository<Product> _productRepository;

        public FavoriteService(
            IFavoriteRepository favoriteRepository,
            IGenericRepository<Product> productRepository)
        {
            _favoriteRepository = favoriteRepository;
            _productRepository = productRepository;
        }

        public async Task<ServiceResponse<List<FavoriteDto>>> GetUserFavoritesAsync(Guid userId)
        {
            var favorites = await _favoriteRepository.GetUserFavoritesWithDetailsAsync(userId);

            var favoriteDtos = favorites
                .Where(f => f.Product != null && !f.Product.IsDeleted)
                .Select(f => new FavoriteDto
                {
                    Id = f.Id,
                    ProductId = f.Product.Id,
                    ProductName = f.Product.Name,
                    Price = f.Product.Price,
                    CategoryName = f.Product.Category?.Name ?? "Kategorisiz",
                    CoverImage = f.Product.ProductImages?.FirstOrDefault(i => i.IsMain)?.Path
                                ?? f.Product.ProductImages?.FirstOrDefault()?.Path,
                    AddedDate = f.CreatedDate
                })
                .ToList();

            return new ServiceResponse<List<FavoriteDto>>(favoriteDtos);
        }

        public async Task<ServiceResponse<bool>> AddToFavoritesAsync(Guid userId, Guid productId)
        {
            var existing = await _favoriteRepository.FindAsync(
                f => f.UserId == userId && f.ProductId == productId && !f.IsDeleted);

            if (existing.Any())
            {
                return new ServiceResponse<bool>("Bu ürün zaten favorilerinizde.");
            }

            var product = await _productRepository.GetByIdAsync(productId);
            if (product == null || product.IsDeleted)
            {
                return new ServiceResponse<bool>("Ürün bulunamadı.");
            }

            var favorite = new UserFavorite
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                ProductId = productId,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _favoriteRepository.AddAsync(favorite);
            await _favoriteRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Ürün favorilere eklendi." };
        }

        public async Task<ServiceResponse<bool>> RemoveFromFavoritesAsync(Guid userId, Guid productId)
        {
            var favorites = await _favoriteRepository.FindAsync(
                f => f.UserId == userId && f.ProductId == productId && !f.IsDeleted);

            var favorite = favorites.FirstOrDefault();

            if (favorite == null)
            {
                return new ServiceResponse<bool>("Favori bulunamadı.");
            }

            favorite.IsDeleted = true;
            await _favoriteRepository.UpdateAsync(favorite);
            await _favoriteRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Ürün favorilerden kaldırıldı." };
        }

        public async Task<ServiceResponse<bool>> IsFavoriteAsync(Guid userId, Guid productId)
        {
            var favorites = await _favoriteRepository.FindAsync(
                f => f.UserId == userId && f.ProductId == productId && !f.IsDeleted);

            return new ServiceResponse<bool>(favorites.Any());
        }

        public async Task<ServiceResponse<List<Guid>>> GetUserFavoriteProductIdsAsync(Guid userId)
        {
            var favorites = await _favoriteRepository.FindAsync(f => f.UserId == userId && !f.IsDeleted);
            var productIds = favorites.Select(f => f.ProductId).ToList();

            return new ServiceResponse<List<Guid>>(productIds);
        }
    }
}