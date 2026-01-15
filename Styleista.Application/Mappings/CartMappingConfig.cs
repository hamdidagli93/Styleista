using Mapster;
using Styleista.Application.DTOs;
using Styleista.Domain.Entities;

namespace Styleista.Application.Mappings
{
    public class CartMappingConfig : IRegister
    {
        public void Register(TypeAdapterConfig config)
        {
            config.NewConfig<CartItem, CartItemDto>()
                .Map(dest => dest.Id, src => src.Id)

                .Map(dest => dest.ProductName, src => src.ProductVariant.Product.Name)

                .Map(dest => dest.Price, src => src.ProductVariant.Product.Price)

                .Map(dest => dest.ImagePath, src => src.ProductVariant.Product.ProductImages
                                                    .FirstOrDefault(pi => pi.IsMain).Path
                                                    ?? src.ProductVariant.Product.ProductImages.FirstOrDefault().Path)

                .Map(dest => dest.ColorName, src => src.ProductVariant.Color.Name)

                .Map(dest => dest.SizeName, src => src.ProductVariant.Size.Name);
        }
    }
}