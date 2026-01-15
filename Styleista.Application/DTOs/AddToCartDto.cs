namespace Styleista.Application.DTOs
{
    public class AddToCartDto
    {
        public Guid ProductVariantId { get; set; }
        public int Quantity { get; set; }
    }
}
