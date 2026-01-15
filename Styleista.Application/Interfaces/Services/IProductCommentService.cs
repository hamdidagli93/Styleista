using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IProductCommentService
    {
        Task<ServiceResponse<List<ProductCommentDto>>> GetProductCommentsAsync(Guid productId);
        Task<ServiceResponse<List<ProductCommentDto>>> GetAllCommentsAsync();
        Task<ServiceResponse<ProductCommentDto>> AddCommentAsync(Guid userId, CreateCommentDto dto);
        Task<ServiceResponse<bool>> ApproveCommentAsync(Guid commentId);
        Task<ServiceResponse<bool>> RejectCommentAsync(Guid commentId);
        Task<ServiceResponse<bool>> DeleteCommentAsync(Guid commentId);
        Task<ServiceResponse<double>> GetProductRatingAsync(Guid productId);
        Task<ServiceResponse<bool>> HasUserCommentedAsync(Guid userId, Guid productId);
    }
}
