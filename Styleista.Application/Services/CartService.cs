using Mapster;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers; 
using Styleista.Domain.Entities;

namespace Styleista.Application.Services
{
    public class CartService : ICartService
    {
        private readonly ICartRepository _cartRepository;
        private readonly IGenericRepository<CartItem> _cartItemRepository;
        private readonly IGenericRepository<ProductVariant> _variantRepository;

        public CartService(
            ICartRepository cartRepository,
            IGenericRepository<CartItem> cartItemRepository,
            IGenericRepository<ProductVariant> variantRepository)
        {
            _cartRepository = cartRepository;
            _cartItemRepository = cartItemRepository;
            _variantRepository = variantRepository;
        }

        public async Task<ServiceResponse<bool>> AddToCartAsync(Guid userId, AddToCartDto addToCartDto)
        {

            var variant = await _variantRepository.GetByIdAsync(addToCartDto.ProductVariantId);
            if (variant == null)
                return new ServiceResponse<bool>("Ürün varyasyonu bulunamadı.");

            if (variant.StockQuantity < addToCartDto.Quantity)
                return new ServiceResponse<bool>($"Yetersiz stok! Mevcut: {variant.StockQuantity}");

            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);

            if (cart == null)
            {
                cart = new Cart
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false,
                    TotalPrice = 0
                };
                await _cartRepository.AddAsync(cart);
                await _cartRepository.SaveChangesAsync();
            }

            var existingItem = cart.CartItems?.FirstOrDefault(ci => ci.ProductVariantId == addToCartDto.ProductVariantId);

            if (existingItem != null)
            {
                existingItem.Quantity += addToCartDto.Quantity;

                if (existingItem.Quantity > variant.StockQuantity)
                    return new ServiceResponse<bool>("Sepetteki miktar stok sınırını aşıyor.");

                await _cartItemRepository.UpdateAsync(existingItem);
            }
            else
            {
                var newItem = new CartItem
                {
                    Id = Guid.NewGuid(),
                    CartId = cart.Id,
                    ProductVariantId = addToCartDto.ProductVariantId,
                    Quantity = addToCartDto.Quantity,
                    CreatedDate = DateTime.Now
                };
                await _cartItemRepository.AddAsync(newItem);
            }

            await _cartItemRepository.SaveChangesAsync();
            return new ServiceResponse<bool>(true) { Message = "Ürün sepete eklendi." };
        }

        public async Task<ServiceResponse<CartDto>> GetCartByUserIdAsync(Guid userId)
        {
            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);

            if (cart == null)
                return new ServiceResponse<CartDto>("Sepet boş.");


            cart.TotalPrice = cart.CartItems.Sum(ci => ci.Quantity * ci.ProductVariant.Product.Price);
            var dto = cart.Adapt<CartDto>();

            return new ServiceResponse<CartDto>(dto);
        }

        public async Task<ServiceResponse<bool>> RemoveFromCartAsync(Guid userId, Guid cartItemId)
        {
            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);
            if (cart == null)
                return new ServiceResponse<bool>("Sepet bulunamadı.");

            var cartItem = cart.CartItems?.FirstOrDefault(ci => ci.Id == cartItemId);
            if (cartItem == null)
                return new ServiceResponse<bool>("Ürün sepette bulunamadı.");

            await _cartItemRepository.DeleteAsync(cartItemId);
            await _cartItemRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Ürün sepetten kaldırıldı." };
        }

        public async Task<ServiceResponse<bool>> UpdateQuantityAsync(Guid userId, Guid cartItemId, int quantity)
        {
            if (quantity < 1)
                return new ServiceResponse<bool>("Miktar en az 1 olmalıdır.");

            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);
            if (cart == null)
                return new ServiceResponse<bool>("Sepet bulunamadı.");

            var cartItem = cart.CartItems?.FirstOrDefault(ci => ci.Id == cartItemId);
            if (cartItem == null)
                return new ServiceResponse<bool>("Ürün sepette bulunamadı.");

            var variant = await _variantRepository.GetByIdAsync(cartItem.ProductVariantId);
            if (variant != null && quantity > variant.StockQuantity)
                return new ServiceResponse<bool>($"Yetersiz stok! Mevcut: {variant.StockQuantity}");

            cartItem.Quantity = quantity;
            cartItem.UpdatedDate = DateTime.Now;
            await _cartItemRepository.UpdateAsync(cartItem);
            await _cartItemRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Miktar güncellendi." };
        }

        public async Task<ServiceResponse<bool>> ClearCartAsync(Guid userId)
        {
            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);
            if (cart == null || cart.CartItems == null || !cart.CartItems.Any())
                return new ServiceResponse<bool>("Sepet zaten boş.");

            foreach (var item in cart.CartItems)
            {
                await _cartItemRepository.DeleteAsync(item.Id);
            }
            await _cartItemRepository.SaveChangesAsync();

            return new ServiceResponse<bool>(true) { Message = "Sepet temizlendi." };
        }

    }
}