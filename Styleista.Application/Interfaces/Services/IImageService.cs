using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IImageService
    {
        Task<ServiceResponse<string>> UploadImageAsync(Stream fileStream, string fileName);
        Task<ServiceResponse<bool>> DeleteImageAsync(string relativePath);
    }
}