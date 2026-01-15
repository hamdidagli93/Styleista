using Mapster;
using Styleista.Application.DTOs;
using Styleista.Application.Interfaces.Repositories;
using Styleista.Application.Interfaces.Services;
using Styleista.Application.Wrappers;
using Styleista.Domain.Entities;
using Styleista.Domain.Enums;

namespace Styleista.Application.Services
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly ICartRepository _cartRepository;
        private readonly IGenericRepository<Address> _addressRepository;
        private readonly IGenericRepository<CartItem> _cartItemRepository;
        private readonly IGenericRepository<ProductVariant> _variantRepository;

        public OrderService(
            IOrderRepository orderRepository,
            ICartRepository cartRepository,
            IGenericRepository<Address> addressRepository,
            IGenericRepository<CartItem> cartItemRepository,
            IGenericRepository<ProductVariant> variantRepository)
        {
            _orderRepository = orderRepository;
            _cartRepository = cartRepository;
            _addressRepository = addressRepository;
            _cartItemRepository = cartItemRepository;
            _variantRepository = variantRepository;
        }

        public async Task<ServiceResponse<Guid>> CreateOrderAsync(Guid userId, CreateOrderDto createOrderDto)
        {
            var cart = await _cartRepository.GetCartWithDetailsByUserIdAsync(userId);
            if (cart == null || !cart.CartItems.Any())
                return new ServiceResponse<Guid>("Sepetiniz boş, sipariş oluşturulamaz.");

            var address = await _addressRepository.GetByIdAsync(createOrderDto.AddressId);
            if (address == null)
                return new ServiceResponse<Guid>("Teslimat adresi bulunamadı.");

            var order = new Order
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                OrderCode = "ORD-" + new Random().Next(100000, 999999),
                CreatedDate = DateTime.Now,
                Status = OrderStatus.Pending,
                ShippingAddress = address.FullAddress,
                IsActive = true,
                IsDeleted = false,
                OrderItems = new List<OrderItem>()
            };

            decimal calculatedTotal = 0;

            foreach (var item in cart.CartItems)
            {
                if (item.ProductVariant.StockQuantity < item.Quantity)
                {
                    return new ServiceResponse<Guid>($"'{item.ProductVariant.Product.Name}' ürününden yeterli stok yok! (Kalan: {item.ProductVariant.StockQuantity})");
                }

                var orderItem = new OrderItem
                {
                    Id = Guid.NewGuid(),
                    OrderId = order.Id,
                    ProductVariantId = item.ProductVariantId,
                    Quantity = item.Quantity,
                    CreatedDate = DateTime.Now,
                    Price = item.ProductVariant.Product.Price
                };

                calculatedTotal += (orderItem.Price * orderItem.Quantity);
                order.OrderItems.Add(orderItem);

                item.ProductVariant.StockQuantity -= item.Quantity;
                await _variantRepository.UpdateAsync(item.ProductVariant);
            }

            order.TotalAmount = calculatedTotal;

            await _orderRepository.AddAsync(order);
            await _orderRepository.SaveChangesAsync();

            foreach (var item in cart.CartItems)
            {
                await _cartItemRepository.DeleteAsync(item.Id);
            }
            await _cartItemRepository.SaveChangesAsync();

            return new ServiceResponse<Guid>(order.Id) { Message = "Siparişiniz başarıyla alındı!" };
        }

        public async Task<ServiceResponse<List<OrderDto>>> GetMyOrdersAsync(Guid userId)
        {
            var orders = await _orderRepository.GetOrdersWithDetailsByUserIdAsync(userId);
            var dtos = orders.Adapt<List<OrderDto>>();

            return new ServiceResponse<List<OrderDto>>(dtos);
        }

        public async Task<ServiceResponse<List<OrderDto>>> GetAllOrdersAsync()
        {
            var orders = await _orderRepository.GetAllOrdersWithDetailsAsync();
            var dtos = orders.Adapt<List<OrderDto>>();

            return new ServiceResponse<List<OrderDto>>(dtos);
        }

        public async Task<ServiceResponse<bool>> UpdateOrderStatusAsync(UpdateOrderStatusDto dto)
        {
            var order = await _orderRepository.GetByIdAsync(dto.OrderId);
            if (order == null)
                return new ServiceResponse<bool>("Sipariş bulunamadı.");

            if (Enum.TryParse<OrderStatus>(dto.Status, out var newStatus))
            {
                order.Status = newStatus;
                await _orderRepository.UpdateAsync(order);
                await _orderRepository.SaveChangesAsync();

                return new ServiceResponse<bool>(true) { Message = "Sipariş durumu güncellendi." };
            }

            return new ServiceResponse<bool>("Geçersiz sipariş durumu.");
        }
    }
}