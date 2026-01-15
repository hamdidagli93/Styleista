using FluentValidation;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _productRepository;
        private readonly IValidator<CreateProductDto> _validator;
        private readonly IGenericRepository<ProductVariant> _variantRepository;
        private readonly IGenericRepository<Color> _colorRepository;
        private readonly IGenericRepository<Size> _sizeRepository;
        private readonly IGenericRepository<ProductImage> _imageRepository;

        public ProductService(
                IProductRepository productRepository,
                IValidator<CreateProductDto> validator,
                IGenericRepository<ProductVariant> variantRepository,
                IGenericRepository<Color> colorRepository,
                IGenericRepository<Size> sizeRepository,
                IGenericRepository<ProductImage> imageRepository)
        {
            _productRepository = productRepository;
            _validator = validator;
            _variantRepository = variantRepository;
            _colorRepository = colorRepository;
            _sizeRepository = sizeRepository;
            _imageRepository = imageRepository;
        }
        public async Task<ServiceResponse<Guid>> CreateProductAsync(CreateProductDto createProductDto)
        {
            var validationResult = await _validator.ValidateAsync(createProductDto);
            if (!validationResult.IsValid)
            {
                var errors = validationResult.Errors.Select(e => e.ErrorMessage).ToList();
                return new ServiceResponse<Guid>(errors);
            }

            var product = new Product
            {
                Id = Guid.NewGuid(),
                Name = createProductDto.Name,
                Description = createProductDto.Description,
                Price = createProductDto.Price,
                CategoryId = createProductDto.CategoryId,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false,
                ProductVariants = new List<ProductVariant>()
            };

            if (createProductDto.Variants != null && createProductDto.Variants.Count > 0)
            {
                foreach (var variantDto in createProductDto.Variants)
                {
                    product.ProductVariants.Add(new ProductVariant
                    {
                        Id = Guid.NewGuid(),
                        ProductId = product.Id,
                        ColorId = variantDto.ColorId,
                        SizeId = variantDto.SizeId,
                        StockQuantity = variantDto.StockQuantity,
                        CreatedDate = DateTime.Now,
                        IsActive = true,
                        IsDeleted = false
                    });
                }
            }
            else
            {
                return new ServiceResponse<Guid>("Lütfen en az bir renk/beden varyantı ekleyiniz.");
            }

            if (!string.IsNullOrEmpty(createProductDto.CoverImage))
            {

                await _imageRepository.AddAsync(new ProductImage
                {
                    Id = Guid.NewGuid(),
                    ProductId = product.Id,
                    Path = createProductDto.CoverImage,
                    IsMain = true,
                    FileType = "image/jpeg"
                });
            }


            await _productRepository.AddAsync(product);
            await _productRepository.SaveChangesAsync();

            return new ServiceResponse<Guid>(product.Id) { Message = "Ürün ve varyantları başarıyla eklendi." };
        }

        public async Task<ServiceResponse<List<ProductDto>>> GetAllProductsAsync()
        {
            var products = await _productRepository.GetAllProductsWithDetailsAsync();

            var productDtos = products.Select(p => new ProductDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name ?? "Kategorisiz",
                CreatedDate = p.CreatedDate,

                CoverImage = p.ProductImages?.FirstOrDefault(pi => pi.IsMain)?.Path
                             ?? p.ProductImages?.FirstOrDefault()?.Path,

                DefaultVariantId = p.ProductVariants?.FirstOrDefault()?.Id

            }).ToList();

            return new ServiceResponse<List<ProductDto>>(productDtos);
        }

        public async Task<ServiceResponse<ProductDetailDto>> GetProductDetailAsync(Guid id)
        {
            var product = await _productRepository.GetProductByIdWithDetailsAsync(id);

            if (product == null)
                return new ServiceResponse<ProductDetailDto>("Ürün bulunamadı.");

            var dto = new ProductDetailDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                CategoryName = product.Category?.Name ?? "Genel",
                CategoryId = product.CategoryId,

                Images = product.ProductImages.Select(img => new ProductImageDto
                {
                    Path = img.Path,
                    FileType = img.FileType,
                    IsMain = img.IsMain
                }).OrderByDescending(x => x.IsMain).ToList(),

                Variants = product.ProductVariants.Select(v => new ProductVariantDto
                {
                    Id = v.Id,
                    ColorId = v.ColorId,
                    ColorName = v.Color.Name,
                    ColorHex = v.Color.HexCode,
                    SizeId = v.SizeId,
                    SizeName = v.Size.Name,
                    StockQuantity = v.StockQuantity
                }).ToList()
            };

            return new ServiceResponse<ProductDetailDto>(dto);
        }

        public async Task<ServiceResponse<bool>> DeleteProductAsync(Guid id)
        {
            var product = await _productRepository.GetByIdAsync(id);
            if (product == null) return new ServiceResponse<bool>("Ürün bulunamadı.");

            await _productRepository.DeleteAsync(id);
            await _productRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Ürün silindi." };
        }

        public async Task<ServiceResponse<bool>> UpdateProductAsync(UpdateProductDto updateProductDto)
        {
            var product = await _productRepository.GetByIdAsync(updateProductDto.Id);
            if (product == null)
                return new ServiceResponse<bool>("Ürün bulunamadı.");

            product.Name = updateProductDto.Name;
            product.Description = updateProductDto.Description;
            product.Price = updateProductDto.Price;
            product.CategoryId = updateProductDto.CategoryId;
            product.UpdatedDate = DateTime.Now;

            await _productRepository.UpdateAsync(product);


            if (updateProductDto.Variants != null && updateProductDto.Variants.Count > 0)
            {
                var existingVariants = await _variantRepository.FindAsync(v => v.ProductId == product.Id && !v.IsDeleted);
                foreach (var oldVariant in existingVariants)
                {
                    await _variantRepository.DeleteAsync(oldVariant.Id);
                }

                foreach (var variantDto in updateProductDto.Variants)
                {
                    var newVariant = new ProductVariant
                    {
                        Id = Guid.NewGuid(),
                        ProductId = product.Id,
                        ColorId = variantDto.ColorId,
                        SizeId = variantDto.SizeId,
                        StockQuantity = variantDto.StockQuantity,
                        CreatedDate = DateTime.Now,
                        IsActive = true,
                        IsDeleted = false
                    };
                    await _variantRepository.AddAsync(newVariant);
                }
            }

            if (!string.IsNullOrEmpty(updateProductDto.CoverImage))
            {
                var existingImages = await _imageRepository.FindAsync(x => x.ProductId == product.Id);
                var mainImage = existingImages.FirstOrDefault(x => x.IsMain) ?? existingImages.FirstOrDefault();

                if (mainImage != null)
                {
                    mainImage.Path = updateProductDto.CoverImage;
                    mainImage.IsMain = true;
                    await _imageRepository.UpdateAsync(mainImage);
                }
                else
                {
                    await _imageRepository.AddAsync(new ProductImage
                    {
                        Id = Guid.NewGuid(),
                        ProductId = product.Id,
                        Path = updateProductDto.CoverImage,
                        IsMain = true,
                        FileType = "image/jpeg"
                    });
                }
            }

            await _productRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Ürün ve varyantlar güncellendi." };
        }

        public async Task<ServiceResponse<List<ProductDto>>> SearchProductsAsync(string query, int limit = 10)
        {
            if (string.IsNullOrWhiteSpace(query) || query.Length < 2)
            {
                return new ServiceResponse<List<ProductDto>>(new List<ProductDto>());
            }

            var products = await _productRepository.GetAllProductsWithDetailsAsync();

            var searchQuery = query.ToLower();

            var filteredProducts = products
                .Where(p =>
                    p.Name.ToLower().Contains(searchQuery) ||
                    (p.Category != null && p.Category.Name.ToLower().Contains(searchQuery)) ||
                    (p.Description != null && p.Description.ToLower().Contains(searchQuery))
                )
                .Take(limit)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category?.Name ?? "Kategorisiz",
                    CreatedDate = p.CreatedDate,
                    CoverImage = p.ProductImages?.FirstOrDefault(pi => pi.IsMain)?.Path
                                 ?? p.ProductImages?.FirstOrDefault()?.Path,
                    DefaultVariantId = p.ProductVariants?.FirstOrDefault()?.Id
                })
                .ToList();

            return new ServiceResponse<List<ProductDto>>(filteredProducts);
        }

        public async Task<ServiceResponse<List<ProductDto>>> GetFilteredProductsAsync(ProductFilterDto filter)
        {
            var products = await _productRepository.GetAllProductsWithDetailsAsync();

            if (filter.CategoryId.HasValue)
            {
                var categoryIds = new List<Guid> { filter.CategoryId.Value };

                var allCategories = products.Select(p => p.Category).Where(c => c != null).Distinct().ToList();
                var childCategories = allCategories.Where(c => c.ParentId == filter.CategoryId.Value).Select(c => c.Id).ToList();
                categoryIds.AddRange(childCategories);

                foreach (var childId in childCategories.ToList())
                {
                    var grandChildren = allCategories.Where(c => c.ParentId == childId).Select(c => c.Id);
                    categoryIds.AddRange(grandChildren);
                }

                products = products.Where(p => categoryIds.Contains(p.CategoryId)).ToList();
            }

            if (filter.MinPrice.HasValue)
            {
                products = products.Where(p => p.Price >= filter.MinPrice.Value).ToList();
            }

            if (filter.MaxPrice.HasValue)
            {
                products = products.Where(p => p.Price <= filter.MaxPrice.Value).ToList();
            }

            if (filter.ColorIds != null && filter.ColorIds.Count > 0)
            {
                products = products.Where(p =>
                    p.ProductVariants.Any(v => filter.ColorIds.Contains(v.ColorId))
                ).ToList();
            }

            if (filter.SizeIds != null && filter.SizeIds.Count > 0)
            {
                products = products.Where(p =>
                    p.ProductVariants.Any(v => filter.SizeIds.Contains(v.SizeId))
                ).ToList();
            }

            products = filter.SortBy?.ToLower() switch
            {
                "price_asc" => products.OrderBy(p => p.Price).ToList(),
                "price_desc" => products.OrderByDescending(p => p.Price).ToList(),
                "name_asc" => products.OrderBy(p => p.Name).ToList(),
                "name_desc" => products.OrderByDescending(p => p.Name).ToList(),
                "newest" => products.OrderByDescending(p => p.CreatedDate).ToList(),
                _ => products.OrderByDescending(p => p.CreatedDate).ToList()
            };

            var productDtos = products.Select(p => new ProductDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name ?? "Kategorisiz",
                CreatedDate = p.CreatedDate,
                CoverImage = p.ProductImages?.FirstOrDefault(pi => pi.IsMain)?.Path
                             ?? p.ProductImages?.FirstOrDefault()?.Path,
                DefaultVariantId = p.ProductVariants?.FirstOrDefault()?.Id
            }).ToList();

            return new ServiceResponse<List<ProductDto>>(productDtos);
        }
    }
}