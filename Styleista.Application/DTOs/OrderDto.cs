namespace Styleista.Application.DTOs
{
    public class OrderDto
    {
        public Guid Id { get; set; }
        public string OrderCode { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; }
        public DateTime CreatedDate { get; set; }
        public List<OrderItemDto> OrderItems { get; set; }
    }
}
