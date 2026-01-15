using Styleista.Application.DTOs;
using Styleista.Application.Wrappers;

namespace Styleista.Application.Interfaces.Services
{
    public interface IOrderService
    {
        Task<ServiceResponse<Guid>> CreateOrderAsync(Guid userId, CreateOrderDto createOrderDto);
        Task<ServiceResponse<List<OrderDto>>> GetMyOrdersAsync(Guid userId);

        Task<ServiceResponse<List<OrderDto>>> GetAllOrdersAsync();
        Task<ServiceResponse<bool>> UpdateOrderStatusAsync(UpdateOrderStatusDto updateOrderStatusDto);
    }
}