using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Services
{
    public class ImageService : IImageService
    {
        private readonly string _uploadPath;
        private readonly string[] _allowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };

        public ImageService(string webRootPath)
        {
            _uploadPath = Path.Combine(webRootPath, "uploads");

            if (!Directory.Exists(_uploadPath))
                Directory.CreateDirectory(_uploadPath);
        }

        public async Task<ServiceResponse<string>> UploadImageAsync(Stream fileStream, string fileName)
        {
            if (fileStream == null || fileStream.Length == 0)
                return new ServiceResponse<string>("Lütfen bir dosya seçin.");

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            if (!_allowedExtensions.Contains(extension))
                return new ServiceResponse<string>("Sadece JPG, PNG, GIF ve WEBP dosyaları yüklenebilir.");

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(_uploadPath, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await fileStream.CopyToAsync(stream);
            }

            var relativePath = $"uploads/{uniqueFileName}";

            return new ServiceResponse<string>(relativePath) { Message = "Resim yüklendi." };
        }

        public async Task<ServiceResponse<bool>> DeleteImageAsync(string relativePath)
        {
            if (string.IsNullOrEmpty(relativePath))
                return new ServiceResponse<bool>("Dosya yolu belirtilmedi.");

            var fileName = Path.GetFileName(relativePath);
            var filePath = Path.Combine(_uploadPath, fileName);

            if (!File.Exists(filePath))
                return new ServiceResponse<bool>("Dosya bulunamadı.");

            await Task.Run(() => File.Delete(filePath));

            return new ServiceResponse<bool>(true) { Message = "Resim silindi." };
        }
    }
}