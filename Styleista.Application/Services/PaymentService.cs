using Styleista.Application.DTOs;
using Styleista.Application.Interfaces;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;
using Styleista.Domain.Enums;
using System.Text.Json;

namespace Styleista.Application.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly IGenericRepository<Cart> _cartRepository;
        private readonly IGenericRepository<CartItem> _cartItemRepository;
        private readonly IGenericRepository<Address> _addressRepository;
        private readonly IGenericRepository<AppUser> _userRepository;
        private readonly IGenericRepository<PendingPayment> _pendingPaymentRepository;
        private readonly IGenericRepository<Order> _orderRepository;
        private readonly IGenericRepository<OrderItem> _orderItemRepository;
        private readonly IGenericRepository<ProductVariant> _productVariantRepository;
        private readonly IGenericRepository<Product> _productRepository;
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IGenericRepository<District> _districtRepository;
        private readonly ICouponService _couponService;
        private readonly ICouponRepository _couponRepository;
        private readonly IPaymentGateway _paymentGateway;

        public PaymentService(
            IGenericRepository<Cart> cartRepository,
            IGenericRepository<CartItem> cartItemRepository,
            IGenericRepository<Address> addressRepository,
            IGenericRepository<AppUser> userRepository,
            IGenericRepository<PendingPayment> pendingPaymentRepository,
            IGenericRepository<Order> orderRepository,
            IGenericRepository<OrderItem> orderItemRepository,
            IGenericRepository<ProductVariant> productVariantRepository,
            IGenericRepository<Product> productRepository,
            IGenericRepository<City> cityRepository,
            IGenericRepository<District> districtRepository,
            ICouponService couponService,
            ICouponRepository couponRepository,
            IPaymentGateway paymentGateway)
        {
            _cartRepository = cartRepository;
            _cartItemRepository = cartItemRepository;
            _addressRepository = addressRepository;
            _userRepository = userRepository;
            _pendingPaymentRepository = pendingPaymentRepository;
            _orderRepository = orderRepository;
            _orderItemRepository = orderItemRepository;
            _productVariantRepository = productVariantRepository;
            _productRepository = productRepository;
            _cityRepository = cityRepository;
            _districtRepository = districtRepository;
            _couponService = couponService;
            _couponRepository = couponRepository;
            _paymentGateway = paymentGateway;
        }

        public async Task<ServiceResponse<PaymentResultDto>> InitiatePaymentAsync(Guid userId, InitiatePaymentDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
                return new ServiceResponse<PaymentResultDto>("Kullanıcı bulunamadı.");

            var address = await _addressRepository.GetByIdAsync(dto.AddressId);
            if (address == null || address.UserId != userId)
                return new ServiceResponse<PaymentResultDto>("Adres bulunamadı.");

            var city = await _cityRepository.GetByIdAsync(address.CityId);
            var district = await _districtRepository.GetByIdAsync(address.DistrictId);
            var cityName = city?.Name ?? "Bilinmiyor";

            var carts = await _cartRepository.FindAsync(c => c.UserId == userId && !c.IsDeleted);
            var cart = carts.FirstOrDefault();
            if (cart == null)
                return new ServiceResponse<PaymentResultDto>("Sepet bulunamadı.");

            var cartItems = await _cartItemRepository.FindAsync(ci => ci.CartId == cart.Id && !ci.IsDeleted);
            if (!cartItems.Any())
                return new ServiceResponse<PaymentResultDto>("Sepet boş.");

            var cartDetails = new List<CartItemSnapshot>();
            var basketItems = new List<PaymentBasketItem>();
            decimal totalAmount = 0;

            foreach (var item in cartItems)
            {
                var variant = await _productVariantRepository.GetByIdAsync(item.ProductVariantId);
                if (variant == null) continue;

                var product = await _productRepository.GetByIdAsync(variant.ProductId);
                if (product == null) continue;

                var itemTotal = product.Price * item.Quantity;
                totalAmount += itemTotal;

                cartDetails.Add(new CartItemSnapshot
                {
                    ProductVariantId = variant.Id,
                    Price = product.Price,
                    Quantity = item.Quantity
                });

                basketItems.Add(new PaymentBasketItem
                {
                    Id = item.Id.ToString(),
                    Name = product.Name,
                    Category = "Giyim",
                    Price = itemTotal
                });
            }

            if (!cartDetails.Any())
                return new ServiceResponse<PaymentResultDto>("Sepette geçerli ürün bulunamadı.");

            decimal discountAmount = 0;
            Guid? couponId = null;
            string? couponCode = null;

            if (!string.IsNullOrEmpty(dto.CouponCode))
            {
                var couponResult = await _couponService.ValidateCouponAsync(dto.CouponCode, totalAmount, userId);
                if (couponResult.Success && couponResult.Data.Success)
                {
                    discountAmount = couponResult.Data.DiscountAmount;
                    couponCode = dto.CouponCode;
                    var coupon = await _couponRepository.GetByCodeAsync(dto.CouponCode);
                    couponId = coupon?.Id;
                }
            }

            decimal finalAmount = totalAmount - discountAmount;
            if (finalAmount < 1) finalAmount = 1;

            if (discountAmount > 0 && basketItems.Any())
            {
                var firstItem = basketItems.First();
                firstItem.Price -= discountAmount;
                if (firstItem.Price < 0) firstItem.Price = 0;
            }

            var paymentRequest = new PaymentRequest
            {
                ConversationId = Guid.NewGuid().ToString(),
                Amount = finalAmount,
                BasketId = cart.Id.ToString(),
                CallbackUrl = "https://twiggier-nobly-catharine.ngrok-free.dev/api/payment/callback",

                Buyer = new PaymentBuyer
                {
                    Id = user.Id.ToString(),
                    Name = user.FirstName,
                    Surname = user.LastName,
                    Email = user.Email,
                    Address = address.FullAddress,
                    City = cityName
                },
                ShippingAddress = new PaymentAddress
                {
                    ContactName = $"{user.FirstName} {user.LastName}",
                    City = cityName,
                    Country = "Turkey",
                    Description = address.FullAddress
                },
                BillingAddress = new PaymentAddress
                {
                    ContactName = $"{user.FirstName} {user.LastName}",
                    City = cityName,
                    Country = "Turkey",
                    Description = address.FullAddress
                },
                BasketItems = basketItems
            };

            var result = await _paymentGateway.InitiatePaymentAsync(paymentRequest);

            if (!result.Success)
            {
                return new ServiceResponse<PaymentResultDto>($"Ödeme başlatılamadı: {result.ErrorMessage}");
            }

            var pendingPayment = new PendingPayment
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                AddressId = dto.AddressId,
                Token = result.Token,
                TotalAmount = totalAmount,
                DiscountAmount = discountAmount,
                CouponId = couponId,
                CouponCode = couponCode,
                CartSnapshot = JsonSerializer.Serialize(cartDetails),
                ExpiresAt = DateTime.Now.AddMinutes(30),
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _pendingPaymentRepository.AddAsync(pendingPayment);
            await _pendingPaymentRepository.SaveChangesAsync();

            return new ServiceResponse<PaymentResultDto>(new PaymentResultDto
            {
                Success = true,
                Message = "Ödeme sayfası hazır.",
                PaymentPageUrl = result.PaymentPageUrl,
                CheckoutFormContent = result.CheckoutFormContent,
                Token = result.Token
            });
        }

        public async Task<ServiceResponse<PaymentCompleteResultDto>> CompletePaymentAsync(string token)
        {
            var pendingPayments = await _pendingPaymentRepository.FindAsync(p => p.Token == token && !p.IsDeleted);
            var pendingPayment = pendingPayments.FirstOrDefault();

            if (pendingPayment == null)
                return new ServiceResponse<PaymentCompleteResultDto>("Ödeme bilgisi bulunamadı.");

            if (pendingPayment.ExpiresAt < DateTime.Now)
                return new ServiceResponse<PaymentCompleteResultDto>("Ödeme süresi dolmuş.");

            var result = await _paymentGateway.VerifyPaymentAsync(token);

            if (!result.Success)
            {
                return new ServiceResponse<PaymentCompleteResultDto>(new PaymentCompleteResultDto
                {
                    Success = false,
                    Message = result.ErrorMessage ?? "Ödeme başarısız."
                });
            }

            var address = await _addressRepository.GetByIdAsync(pendingPayment.AddressId);
            string shippingAddressText = "Adres bilgisi yok";

            if (address != null)
            {
                var city = await _cityRepository.GetByIdAsync(address.CityId);
                var district = await _districtRepository.GetByIdAsync(address.DistrictId);
                shippingAddressText = $"{address.Title} - {address.FullAddress}, {district?.Name ?? ""}/{city?.Name ?? ""}";
            }

            var order = new Order
            {
                Id = Guid.NewGuid(),
                UserId = pendingPayment.UserId,
                OrderCode = $"STY-{DateTime.Now:yyyyMMdd}-{Guid.NewGuid().ToString()[..6].ToUpper()}",
                Status = OrderStatus.Pending,
                SubTotal = pendingPayment.TotalAmount,
                DiscountAmount = pendingPayment.DiscountAmount,
                ShippingCost = 0,
                TotalAmount = pendingPayment.TotalAmount - pendingPayment.DiscountAmount,
                CouponId = pendingPayment.CouponId,
                CouponCode = pendingPayment.CouponCode,
                ShippingAddress = shippingAddressText,
                PaymentTransactionId = result.PaymentId,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            await _orderRepository.AddAsync(order);

            var cartSnapshot = JsonSerializer.Deserialize<List<CartItemSnapshot>>(pendingPayment.CartSnapshot);
            foreach (var item in cartSnapshot)
            {
                var orderItem = new OrderItem
                {
                    Id = Guid.NewGuid(),
                    OrderId = order.Id,
                    ProductVariantId = item.ProductVariantId,
                    Price = item.Price,
                    Quantity = item.Quantity,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false
                };
                await _orderItemRepository.AddAsync(orderItem);

                var variant = await _productVariantRepository.GetByIdAsync(item.ProductVariantId);
                if (variant != null)
                {
                    variant.StockQuantity -= item.Quantity;
                    await _productVariantRepository.UpdateAsync(variant);
                }
            }

            if (pendingPayment.CouponId.HasValue)
            {
                await _couponService.UseCouponAsync(
                    pendingPayment.CouponId.Value,
                    pendingPayment.UserId,
                    order.Id,
                    pendingPayment.DiscountAmount);
            }

            var carts = await _cartRepository.FindAsync(c => c.UserId == pendingPayment.UserId && !c.IsDeleted);
            var cart = carts.FirstOrDefault();
            if (cart != null)
            {
                var cartItems = await _cartItemRepository.FindAsync(ci => ci.CartId == cart.Id && !ci.IsDeleted);
                foreach (var item in cartItems)
                {
                    item.IsDeleted = true;
                    await _cartItemRepository.UpdateAsync(item);
                }
            }

            pendingPayment.IsDeleted = true;
            await _pendingPaymentRepository.UpdateAsync(pendingPayment);
            await _pendingPaymentRepository.SaveChangesAsync();

            return new ServiceResponse<PaymentCompleteResultDto>(new PaymentCompleteResultDto
            {
                Success = true,
                Message = "Ödeme başarılı! Siparişiniz oluşturuldu.",
                OrderId = order.Id
            });
        }

        private class CartItemSnapshot
        {
            public Guid ProductVariantId { get; set; }
            public decimal Price { get; set; }
            public int Quantity { get; set; }
        }
    }
}