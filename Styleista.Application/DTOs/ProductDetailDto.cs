namespace Styleista.Application.DTOs
{
    public class ProductDetailDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }

        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; }


        public List<ProductImageDto> Images { get; set; }
        public List<ProductVariantDto> Variants { get; set; }
    }
}
