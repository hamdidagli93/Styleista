namespace Styleista.Application.DTOs
{
    public class ProductVariantDto
    {
        public Guid Id { get; set; }
        public Guid ColorId { get; set; }
        public string ColorName { get; set; }
        public string ColorHex { get; set; }
        public Guid SizeId { get; set; }
        public string SizeName { get; set; }
        public int StockQuantity { get; set; }
    }
}