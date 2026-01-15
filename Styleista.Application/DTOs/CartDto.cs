namespace Styleista.Application.DTOs
{
    public class CartDto
    {
        public Guid Id { get; set; }
        public decimal TotalPrice { get; set; }
        public List<CartItemDto> CartItems { get; set; }
    }
}
