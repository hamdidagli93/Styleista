using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class ProductCommentService : IProductCommentService
    {
        private readonly IProductCommentRepository _commentRepository;
        private readonly IGenericRepository<Product> _productRepository;

        public ProductCommentService(
            IProductCommentRepository commentRepository,
            IGenericRepository<Product> productRepository)
        {
            _commentRepository = commentRepository;
            _productRepository = productRepository;
        }

        public async Task<ServiceResponse<List<ProductCommentDto>>> GetProductCommentsAsync(Guid productId)
        {
            var comments = await _commentRepository.GetProductCommentsWithUserAsync(productId, onlyApproved: true);

            var commentDtos = comments.Select(c => new ProductCommentDto
            {
                Id = c.Id,
                ProductId = c.ProductId,
                ProductName = c.Product?.Name ?? "",
                UserName = $"{c.AppUser?.FirstName} {c.AppUser?.LastName}".Trim(),
                Text = c.Text,
                StarRating = c.StarRating,
                IsApproved = c.IsApproved,
                CreatedDate = c.CreatedDate
            }).ToList();

            return new ServiceResponse<List<ProductCommentDto>>(commentDtos);
        }

        public async Task<ServiceResponse<List<ProductCommentDto>>> GetAllCommentsAsync()
        {
            var comments = await _commentRepository.GetAllCommentsWithDetailsAsync();

            var commentDtos = comments.Select(c => new ProductCommentDto
            {
                Id = c.Id,
                ProductId = c.ProductId,
                ProductName = c.Product?.Name ?? "",
                UserName = $"{c.AppUser?.FirstName} {c.AppUser?.LastName}".Trim(),
                Text = c.Text,
                StarRating = c.StarRating,
                IsApproved = c.IsApproved,
                CreatedDate = c.CreatedDate
            }).ToList();

            return new ServiceResponse<List<ProductCommentDto>>(commentDtos);
        }

        public async Task<ServiceResponse<ProductCommentDto>> AddCommentAsync(Guid userId, CreateCommentDto dto)
        {
            var product = await _productRepository.GetByIdAsync(dto.ProductId);
            if (product == null || product.IsDeleted)
            {
                return new ServiceResponse<ProductCommentDto>("Ürün bulunamadı.");
            }

            if (dto.StarRating < 1 || dto.StarRating > 5)
            {
                return new ServiceResponse<ProductCommentDto>("Puan 1-5 arasında olmalıdır.");
            }

            if (string.IsNullOrWhiteSpace(dto.Text) || dto.Text.Length < 10)
            {
                return new ServiceResponse<ProductCommentDto>("Yorum en az 10 karakter olmalıdır.");
            }

            var existingComments = await _commentRepository.FindAsync(
                c => c.UserId == userId && c.ProductId == dto.ProductId && !c.IsDeleted);

            if (existingComments.Any())
            {
                return new ServiceResponse<ProductCommentDto>("Bu ürüne zaten yorum yapmışsınız.");
            }

            var comment = new ProductComment
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                ProductId = dto.ProductId,
                Text = dto.Text,
                StarRating = dto.StarRating,
                IsApproved = false,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _commentRepository.AddAsync(comment);
            await _commentRepository.SaveChangesAsync();

            var resultDto = new ProductCommentDto
            {
                Id = comment.Id,
                ProductId = comment.ProductId,
                Text = comment.Text,
                StarRating = comment.StarRating,
                IsApproved = comment.IsApproved,
                CreatedDate = comment.CreatedDate
            };

            return new ServiceResponse<ProductCommentDto>(resultDto)
            {
                Message = "Yorumunuz onay bekliyor."
            };
        }

        public async Task<ServiceResponse<bool>> ApproveCommentAsync(Guid commentId)
        {
            var comment = await _commentRepository.GetByIdAsync(commentId);
            if (comment == null || comment.IsDeleted)
            {
                return new ServiceResponse<bool>("Yorum bulunamadı.");
            }

            comment.IsApproved = true;
            await _commentRepository.UpdateAsync(comment);
            await _commentRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Yorum onaylandı." };
        }

        public async Task<ServiceResponse<bool>> RejectCommentAsync(Guid commentId)
        {
            var comment = await _commentRepository.GetByIdAsync(commentId);
            if (comment == null || comment.IsDeleted)
            {
                return new ServiceResponse<bool>("Yorum bulunamadı.");
            }

            comment.IsApproved = false;
            await _commentRepository.UpdateAsync(comment);
            await _commentRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Yorum reddedildi." };
        }

        public async Task<ServiceResponse<bool>> DeleteCommentAsync(Guid commentId)
        {
            var comment = await _commentRepository.GetByIdAsync(commentId);
            if (comment == null || comment.IsDeleted)
            {
                return new ServiceResponse<bool>("Yorum bulunamadı.");
            }

            comment.IsDeleted = true;
            await _commentRepository.UpdateAsync(comment);
            await _commentRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Yorum silindi." };
        }

        public async Task<ServiceResponse<double>> GetProductRatingAsync(Guid productId)
        {
            var rating = await _commentRepository.GetProductAverageRatingAsync(productId);
            return new ServiceResponse<double>(Math.Round(rating, 1));
        }

        public async Task<ServiceResponse<bool>> HasUserCommentedAsync(Guid userId, Guid productId)
        {
            var comments = await _commentRepository.FindAsync(
                c => c.UserId == userId && c.ProductId == productId && !c.IsDeleted);

            return new ServiceResponse<bool>(comments.Any());
        }
    }
}